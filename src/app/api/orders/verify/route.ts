import { orders } from '@/lib/db';
import { toCustomerOrder } from '@/lib/data';
import { bad, body, ok, safe, str } from '@/lib/http';
import { checkPaymentSignature, razorpayReady, settlePayment } from '@/lib/razorpay';

export const POST = (req: Request) => safe(async () => {
  if (!razorpayReady()) return bad('Online payment is off.');
  const b = await body(req);
  const orderId = str(b.razorpay_order_id), paymentId = str(b.razorpay_payment_id), sig = str(b.razorpay_signature);
  if (!orderId || !checkPaymentSignature(orderId, paymentId, sig)) return bad('Payment could not be verified.');
  const col = await orders();
  const order = await col.findOne({ razorpayOrderId: orderId });
  if (!order) return bad('Order not found.', 404);
  if (!(await settlePayment(order, paymentId))) return bad('Payment is still processing.', 409);
  return ok({ order: toCustomerOrder((await col.findOne({ razorpayOrderId: orderId }))!) });
});
