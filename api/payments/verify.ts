import {
  type ApiRequest,
  type ApiResponse,
  handleVerifyPayment,
  sendJson,
} from '../_lib/payments';

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    sendJson(res, 405, { error: 'Method not allowed' });
    return;
  }
  await handleVerifyPayment(req, res);
}
