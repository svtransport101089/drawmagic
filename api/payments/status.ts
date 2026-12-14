import {
  type ApiRequest,
  type ApiResponse,
  handlePaymentStatus,
  sendJson,
} from '../_lib/payments';

export default function handler(req: ApiRequest, res: ApiResponse): void {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    sendJson(res, 405, { error: 'Method not allowed' });
    return;
  }
  handlePaymentStatus(res);
}
