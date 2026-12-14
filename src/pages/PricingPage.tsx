import React, { useEffect, useState } from 'react';
import { AlertCircle, Check, CheckCircle2, Info, Loader2, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useRouter } from '../context/RouterContext';

type PaidPlanTier = 'pro' | 'creator' | 'school';

interface PlanConfig {
  id: 'free' | PaidPlanTier;
  name: string;
  audience: string;
  price: string;
  cadence: string;
  activeNow: boolean;
  features: string[];
}

interface VerifiedReceipt {
  verified: boolean;
  orderId: string;
  paymentId: string;
  planTier: string;
  verifiedAt: string;
}

interface RazorpayHandlerResponse {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

interface RazorpayCheckoutOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  prefill?: {
    name?: string;
    email?: string;
  };
  theme?: {
    color?: string;
  };
  handler: (response: RazorpayHandlerResponse) => void;
  modal?: {
    ondismiss?: () => void;
  };
}

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayCheckoutOptions) => {
      open: () => void;
      on?: (event: string, cb: (res: { error?: { description?: string } }) => void) => void;
    };
  }
}

const PLANS: PlanConfig[] = [
  {
    id: 'free',
    name: 'FREE',
    audience: 'For everyone starting out',
    price: '₹0',
    cadence: 'Forever free',
    activeNow: true,
    features: [
      'Full browser Drawing Studio with layers & shapes',
      '13 Kids Colouring categories with click-to-fill',
      'Bundled creative templates & gallery access',
      'Unlimited local IndexedDB project storage & JSON backup',
      'PNG, JPEG, A4 PDF downloads & direct printing',
    ],
  },
  {
    id: 'pro',
    name: 'PRO',
    audience: 'For hobby illustrators & designers',
    price: '₹99',
    cadence: 'per month',
    activeNow: true,
    features: [
      'Everything in Free',
      'Advanced custom brush & texture packs',
      'Extended premium template library',
      'Multi-page PDF portfolio export',
    ],
  },
  {
    id: 'creator',
    name: 'CREATOR',
    audience: 'For digital creators & studios',
    price: '₹299',
    cadence: 'per month',
    activeNow: true,
    features: [
      'Everything in Pro',
      'Expanded creative asset library',
      'Advanced project versioning & organization tools',
      'Priority access to upcoming cloud sync & AI tools',
    ],
  },
  {
    id: 'school',
    name: 'SCHOOL',
    audience: 'For teachers & educational institutions',
    price: '₹999',
    cadence: 'per month',
    activeNow: true,
    features: [
      'Classroom-oriented activity packs',
      'Curriculum-aligned educational colouring worksheets',
      'Teacher printable lesson bundles',
      'Dedicated institutional support roadmap',
    ],
  },
];

function loadRazorpayCheckoutScript(): Promise<void> {
  if (typeof window !== 'undefined' && window.Razorpay) {
    return Promise.resolve();
  }
  return new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      'script[src="https://checkout.razorpay.com/v1/checkout.js"]',
    );
    if (existing) {
      existing.addEventListener('load', () => resolve(), { once: true });
      existing.addEventListener(
        'error',
        () => reject(new Error('Failed to load Razorpay Checkout script.')),
        { once: true },
      );
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Failed to load Razorpay Checkout script.'));
    document.body.appendChild(script);
  });
}

export function PricingPage() {
  const { navigate } = useRouter();
  const { user, profile } = useAuth();
  const [configured, setConfigured] = useState<boolean | null>(null);
  const [busyPlan, setBusyPlan] = useState<PaidPlanTier | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<VerifiedReceipt | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/payments/status')
      .then(async (res) => {
        if (!res.ok) return { configured: false };
        return (await res.json()) as { configured?: boolean };
      })
      .then((data) => {
        if (!cancelled) {
          setConfigured(Boolean(data.configured));
        }
      })
      .catch(() => {
        if (!cancelled) {
          setConfigured(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  async function handlePaidCheckout(plan: PlanConfig) {
    if (plan.id === 'free') {
      navigate('/studio');
      return;
    }

    if (!user) {
      navigate('/login');
      return;
    }

    const planTier = plan.id;
    setErrorMsg(null);
    setReceipt(null);
    setBusyPlan(planTier);

    try {
      const idToken = await user.getIdToken();
      const orderRes = await fetch('/api/payments/create-order', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({ planTier }),
      });

      const orderData = (await orderRes.json()) as {
        orderId?: string;
        amount?: number;
        currency?: string;
        keyId?: string;
        planLabel?: string;
        error?: string;
      };

      if (!orderRes.ok || !orderData.orderId || !orderData.keyId || !orderData.amount) {
        throw new Error(orderData.error || 'Could not initialize Razorpay order.');
      }

      await loadRazorpayCheckoutScript();
      if (!window.Razorpay) {
        throw new Error('Razorpay Checkout is unavailable in this browser.');
      }

      const razorpay = new window.Razorpay({
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency || 'INR',
        name: 'DrawMagic',
        description: orderData.planLabel || `DrawMagic ${plan.name}`,
        order_id: orderData.orderId,
        prefill: {
          name: profile?.displayName || user.displayName || '',
          email: user.email || '',
        },
        theme: {
          color: '#4f46e5',
        },
        modal: {
          ondismiss: () => {
            setBusyPlan(null);
          },
        },
        handler: async (response: RazorpayHandlerResponse) => {
          try {
            const freshToken = await user.getIdToken();
            const verifyRes = await fetch('/api/payments/verify', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${freshToken}`,
              },
              body: JSON.stringify({
                orderId: response.razorpay_order_id,
                paymentId: response.razorpay_payment_id,
                signature: response.razorpay_signature,
                planTier,
              }),
            });

            const verifyData = (await verifyRes.json()) as VerifiedReceipt & { error?: string };
            if (!verifyRes.ok || !verifyData.verified) {
              throw new Error(verifyData.error || 'Payment signature verification failed.');
            }

            setReceipt(verifyData);
          } catch (err) {
            setErrorMsg(
              err instanceof Error ? err.message : 'Unable to verify payment signature.',
            );
          } finally {
            setBusyPlan(null);
          }
        },
      });

      razorpay.on?.('payment.failed', (failure) => {
        setErrorMsg(failure?.error?.description || 'Payment failed or was cancelled.');
        setBusyPlan(null);
      });

      razorpay.open();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Checkout could not be started.');
      setBusyPlan(null);
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 lg:py-20">
      <div className="max-w-3xl">
        <p className="text-sm font-semibold text-indigo-600 dark:text-indigo-400">Pricing & Plans</p>
        <h1 className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white [text-wrap:balance]">
          Transparent plans built around a ₹0 free foundation
        </h1>
        <p className="mt-4 text-base text-slate-600 dark:text-slate-400 leading-relaxed">
          Start creating immediately on the Free plan with no credit card required, or upgrade any time with Razorpay server-verified checkout.
        </p>
      </div>

      {/* Server configuration / security notice */}
      {configured === false ? (
        <div className="mt-8 rounded-2xl border border-amber-200 dark:border-amber-900/70 bg-amber-50/80 dark:bg-amber-950/30 p-5 flex items-start gap-3">
          <Info className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
          <div className="text-sm text-slate-700 dark:text-slate-300">
            <p className="font-semibold text-slate-900 dark:text-white">
              Razorpay server credentials not yet configured
            </p>
            <p className="mt-1">
              To activate paid checkout securely, add <code className="font-mono text-xs px-1.5 py-0.5 rounded bg-amber-100 dark:bg-amber-900/60">RAZORPAY_KEY_ID</code> and <code className="font-mono text-xs px-1.5 py-0.5 rounded bg-amber-100 dark:bg-amber-900/60">RAZORPAY_KEY_SECRET</code> in your hosting environment variables (<strong>Vercel Project → Settings → Environment Variables</strong> or <strong>AI Studio → Settings → Secrets</strong>) and redeploy or restart. Keys are never stored in browser code.
            </p>
          </div>
        </div>
      ) : (
        <div className="mt-8 rounded-2xl border border-indigo-200 dark:border-indigo-900 bg-indigo-50/70 dark:bg-indigo-950/40 p-5 flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
          <div className="text-sm text-slate-700 dark:text-slate-300">
            <p className="font-semibold text-slate-900 dark:text-white">
              Server-verified Razorpay Checkout
            </p>
            <p className="mt-1">
              Orders and payment signatures are created and verified on the server using your signed-in account. On Starter Tier Firebase projects, verified payments produce an instant receipt and can be reflected in your account tier via the Admin Console or after linking an upgraded GCP project for server-side Firestore updates.
            </p>
          </div>
        </div>
      )}

      {errorMsg && (
        <div
          role="alert"
          className="mt-6 rounded-2xl border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 p-4 flex items-start gap-3 text-sm text-rose-800 dark:text-rose-200"
        >
          <AlertCircle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">Checkout could not be completed</p>
            <p className="mt-0.5">{errorMsg}</p>
          </div>
        </div>
      )}

      {receipt && (
        <div
          role="status"
          className="mt-6 rounded-2xl border border-emerald-200 dark:border-emerald-900 bg-emerald-50 dark:bg-emerald-950/40 p-5 flex items-start gap-3 text-sm text-emerald-900 dark:text-emerald-100"
        >
          <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-bold">
              Payment Verified — {receipt.planTier.toUpperCase()} Plan Receipt
            </p>
            <p className="text-emerald-800 dark:text-emerald-200">
              Your Razorpay signature was verified by the server. Keep these reference IDs for your records:
            </p>
            <div className="mt-2 grid grid-cols-1 sm:grid-cols-3 gap-2 font-mono text-xs bg-white/80 dark:bg-slate-900/70 rounded-xl p-3 border border-emerald-200 dark:border-emerald-800">
              <div>
                <span className="block text-slate-500 dark:text-slate-400">Order ID</span>
                <span className="break-all text-slate-900 dark:text-white">{receipt.orderId}</span>
              </div>
              <div>
                <span className="block text-slate-500 dark:text-slate-400">Payment ID</span>
                <span className="break-all text-slate-900 dark:text-white">{receipt.paymentId}</span>
              </div>
              <div>
                <span className="block text-slate-500 dark:text-slate-400">Verified At</span>
                <span className="text-slate-900 dark:text-white">
                  {new Date(receipt.verifiedAt).toLocaleString()}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {PLANS.map((plan) => {
          const isFree = plan.id === 'free';
          const isBusy = busyPlan === plan.id;
          const isCurrentPlan = (profile?.planTier || 'free') === plan.id;
          const disabledPaid = !isFree && (configured === false || configured === null || busyPlan !== null);

          return (
            <div
              key={plan.name}
              className={`rounded-2xl border p-6 flex flex-col justify-between ${
                isFree || plan.id === 'pro'
                  ? 'border-indigo-600 dark:border-indigo-500 bg-white dark:bg-slate-900'
                  : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/50'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">{plan.name}</h2>
                  <span className="text-xs font-medium text-indigo-600 dark:text-indigo-400">
                    {isCurrentPlan ? 'Current Plan' : isFree ? 'Free Forever' : 'Razorpay'}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{plan.audience}</p>
                <div className="mt-5 flex items-baseline gap-1.5">
                  <span className="text-3xl font-extrabold text-slate-900 dark:text-white tabular-nums">
                    {plan.price}
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400">{plan.cadence}</span>
                </div>

                <ul className="mt-6 space-y-3 text-sm text-slate-600 dark:text-slate-300">
                  {plan.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2.5">
                      <Check className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8">
                {isFree ? (
                  <button
                    type="button"
                    onClick={() => navigate('/studio')}
                    className="w-full py-2.5 px-4 text-sm font-semibold whitespace-nowrap text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors cursor-pointer"
                  >
                    Start Free in Studio
                  </button>
                ) : !user ? (
                  <button
                    type="button"
                    onClick={() => navigate('/login')}
                    className="w-full py-2.5 px-4 text-sm font-semibold whitespace-nowrap text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 border border-indigo-200 dark:border-indigo-800 rounded-lg transition-colors cursor-pointer"
                  >
                    Sign in to Upgrade
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={disabledPaid}
                    onClick={() => handlePaidCheckout(plan)}
                    className={`w-full py-2.5 px-4 text-sm font-semibold whitespace-nowrap rounded-lg transition-colors flex items-center justify-center gap-2 ${
                      configured === false
                        ? 'text-slate-500 dark:text-slate-400 bg-slate-200/70 dark:bg-slate-800 cursor-not-allowed'
                        : 'text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 cursor-pointer disabled:cursor-not-allowed'
                    }`}
                  >
                    {isBusy && <Loader2 className="w-4 h-4 animate-spin" />}
                    {configured === null
                      ? 'Checking Gateway...'
                      : configured === false
                        ? 'Set Server Secrets First'
                        : isBusy
                          ? 'Opening Checkout...'
                          : `Upgrade (${plan.price})`}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
