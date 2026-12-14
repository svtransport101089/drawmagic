import 'dotenv/config';
import path from 'node:path';
import express, { type Request, type Response } from 'express';
import {
  handleCreateOrder,
  handlePaymentStatus,
  handleVerifyPayment,
} from './api/_lib/payments.ts';

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/payments/status', (_req: Request, res: Response) => {
    handlePaymentStatus(res);
  });

  app.post('/api/payments/create-order', async (req: Request, res: Response) => {
    await handleCreateOrder(req, res);
  });

  app.post('/api/payments/verify', async (req: Request, res: Response) => {
    await handleVerifyPayment(req, res);
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`DrawMagic server listening on port ${port}`);
  });
}

void startServer();
