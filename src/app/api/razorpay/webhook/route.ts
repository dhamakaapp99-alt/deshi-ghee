import { orders } from '@/lib/db';
import { bad, ok, safe } from '@/lib/http';
import { checkWebhookSignature, razorpayReady, settlePayment } from '@/lib/razorpay';

/** Razorpay calls this even if the customer closes the browser right after paying. */
export const POST = (req: Request) => safe(async () => {
  const raw = await req.text();
  if (!razorpayReady() || !checkWebhookSignature(raw, req.headers.get('x-razorpay-signature') ?? '')) return bad('Bad signature.', 401);
  const event = JSON.parse(raw);
  const p = event?.payload?.payment?.entity;
  if (['payment.captured', 'order.paid'].includes(event?.event) && typeof p?.order_id === 'string' && typeof p?.id === 'string') {
    const order = await (await orders()).findOne({ razorpayOrderId: p.order_id });
    if (order) await settlePayment(order, p.id);
  }
  return ok();
});
