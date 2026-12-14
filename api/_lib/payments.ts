import crypto from 'node:crypto';
import fs from 'node:fs';
import type { IncomingMessage, ServerResponse } from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getApp, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';

export type ApiRequest = IncomingMessage & {
  body?: unknown;
  method?: string;
};

export type ApiResponse = ServerResponse;

function resolveFirebaseProjectId(): string {
  const fromEnv = (process.env.FIREBASE_PROJECT_ID || '').trim();
  if (fromEnv) return fromEnv;

  const currentDir = path.dirname(fileURLToPath(import.meta.url));
  const candidates = [
    path.resolve(currentDir, '../../firebase-applet-config.json'),
    path.resolve(process.cwd(), 'firebase-applet-config.json'),
  ];

  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      const parsed = JSON.parse(fs.readFileSync(candidate, 'utf8')) as { projectId?: string };
      if (parsed.projectId) return parsed.projectId;
    }
  }

  throw new Error('Unable to locate firebase-applet-config.json or FIREBASE_PROJECT_ID.');
}

function getAdminApp() {
  if (getApps().length) return getApp();
  return initializeApp({ projectId: resolveFirebaseProjectId() });
}

export const PLAN_PRICES_PAISE: Record<string, { amount: number; label: string }> = {
  pro: { amount: 9900, label: 'DrawMagic Pro (Monthly)' },
  creator: { amount: 29900, label: 'DrawMagic Creator (Monthly)' },
  school: { amount: 99900, label: 'DrawMagic School (Monthly)' },
};

export function sendJson(res: ApiResponse, statusCode: number, payload: unknown): void {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(payload));
}

async function readJsonBody(req: ApiRequest): Promise<Record<string, unknown>> {
  if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) {
    return req.body as Record<string, unknown>;
  }
  if (typeof req.body === 'string') {
    return req.body.trim() ? (JSON.parse(req.body) as Record<string, unknown>) : {};
  }

  const chunks: Buffer[] = [];
  let totalBytes = 0;
  const maxBytes = 64 * 1024;

  for await (const chunk of req) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    totalBytes += buf.length;
    if (totalBytes > maxBytes) {
      throw new Error('Request payload too large');
    }
    chunks.push(buf);
  }

  const raw = Buffer.concat(chunks).toString('utf8').trim();
  if (!raw) return {};
  const parsed = JSON.parse(raw) as unknown;
  return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : {};
}

async function verifyCaller(req: ApiRequest): Promise<{ uid: string; email?: string }> {
  const rawHeader = req.headers.authorization;
  const authHeader = Array.isArray(rawHeader) ? rawHeader[0] || '' : rawHeader || '';
  if (!authHeader.startsWith('Bearer ')) {
    throw new Error('Missing Authorization Bearer token');
  }
  const idToken = authHeader.slice('Bearer '.length).trim();
  if (!idToken) {
    throw new Error('Empty Firebase ID token');
  }
  const decoded = await getAuth(getAdminApp()).verifyIdToken(idToken);
  return { uid: decoded.uid, email: decoded.email };
}

function getRazorpayCredentials(): { keyId: string; keySecret: string } | null {
  const keyId = (process.env.RAZORPAY_KEY_ID || '').trim();
  const keySecret = (process.env.RAZORPAY_KEY_SECRET || '').trim();
  if (!keyId || !keySecret) return null;
  return { keyId, keySecret };
}

export function handlePaymentStatus(res: ApiResponse): void {
  const creds = getRazorpayCredentials();
  sendJson(res, 200, { configured: Boolean(creds) });
}

export async function handleCreateOrder(req: ApiRequest, res: ApiResponse): Promise<void> {
  try {
    const caller = await verifyCaller(req);
    const creds = getRazorpayCredentials();
    if (!creds) {
      sendJson(res, 503, {
        error:
          'Razorpay server credentials are not configured. Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in your hosting environment variables.',
      });
      return;
    }

    const body = await readJsonBody(req);
    const planTier = typeof body.planTier === 'string' ? body.planTier.trim() : '';
    const plan = PLAN_PRICES_PAISE[planTier];
    if (!plan) {
      sendJson(res, 400, { error: 'Invalid plan selected.' });
      return;
    }

    const authToken = Buffer.from(`${creds.keyId}:${creds.keySecret}`).toString('base64');
    const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${authToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: plan.amount,
        currency: 'INR',
        receipt: `dm_${planTier}_${Date.now()}`.slice(0, 40),
        notes: {
          uid: caller.uid,
          planTier,
        },
      }),
    });

    const orderData = (await rzpRes.json()) as {
      id?: string;
      amount?: number;
      currency?: string;
      error?: { description?: string };
    };

    if (!rzpRes.ok || !orderData.id) {
      sendJson(res, 502, {
        error: orderData.error?.description || 'Failed to create Razorpay order.',
      });
      return;
    }

    sendJson(res, 200, {
      orderId: orderData.id,
      amount: orderData.amount,
      currency: orderData.currency || 'INR',
      keyId: creds.keyId,
      planTier,
      planLabel: plan.label,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unauthorized';
    const status = message.includes('token') || message.includes('Bearer') ? 401 : 500;
    sendJson(res, status, { error: message });
  }
}

export async function handleVerifyPayment(req: ApiRequest, res: ApiResponse): Promise<void> {
  try {
    const caller = await verifyCaller(req);
    const creds = getRazorpayCredentials();
    if (!creds) {
      sendJson(res, 503, { error: 'Razorpay server credentials are not configured.' });
      return;
    }

    const body = await readJsonBody(req);
    const orderId = typeof body.orderId === 'string' ? body.orderId.trim() : '';
    const paymentId = typeof body.paymentId === 'string' ? body.paymentId.trim() : '';
    const signature = typeof body.signature === 'string' ? body.signature.trim() : '';
    const planTier = typeof body.planTier === 'string' ? body.planTier.trim() : '';

    if (!orderId || !paymentId || !signature || !PLAN_PRICES_PAISE[planTier]) {
      sendJson(res, 400, { error: 'Missing required payment verification fields.' });
      return;
    }

    const expectedHex = crypto
      .createHmac('sha256', creds.keySecret)
      .update(`${orderId}|${paymentId}`)
      .digest('hex');

    const expectedBuf = Buffer.from(expectedHex, 'utf8');
    const actualBuf = Buffer.from(signature, 'utf8');
    if (expectedBuf.length !== actualBuf.length || !crypto.timingSafeEqual(expectedBuf, actualBuf)) {
      sendJson(res, 400, { error: 'Invalid payment signature.' });
      return;
    }

    const authToken = Buffer.from(`${creds.keyId}:${creds.keySecret}`).toString('base64');
    const orderRes = await fetch(`https://api.razorpay.com/v1/orders/${encodeURIComponent(orderId)}`, {
      headers: { Authorization: `Basic ${authToken}` },
    });
    if (!orderRes.ok) {
      sendJson(res, 400, { error: 'Unable to verify order with Razorpay.' });
      return;
    }
    const order = (await orderRes.json()) as {
      notes?: { uid?: string; planTier?: string };
    };
    if (order.notes?.uid !== caller.uid || order.notes?.planTier !== planTier) {
      sendJson(res, 403, { error: 'Order ownership mismatch.' });
      return;
    }

    sendJson(res, 200, {
      verified: true,
      orderId,
      paymentId,
      planTier,
      uid: caller.uid,
      verifiedAt: new Date().toISOString(),
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Verification failed';
    const status = message.includes('token') || message.includes('Bearer') ? 401 : 500;
    sendJson(res, status, { error: message });
  }
}
