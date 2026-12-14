import { orders } from '@/lib/db';
import { toAdminOrder } from '@/lib/data';
import { admin, bad, body, ok, str } from '@/lib/http';
import type { OrderStatus, PaymentStatus } from '@/lib/types';

const STATUSES = ['new', 'confirmed', 'packed', 'shipped', 'delivered', 'cancelled'];

export const PATCH = admin(async (req: Request, { params }: { params: Promise<{ no: string }> }) => {
  const { no } = await params, b = await body(req), col = await orders();
  const o = await col.findOne({ orderNumber: no });
  if (!o) return bad('Order नहीं मिला।', 404);
  const now = new Date(), set: Record<string, unknown> = { updatedAt: now };
  let push = {};
  if (b.status !== undefined && b.status !== o.status) {
    if (!STATUSES.includes(b.status as string)) return bad('Status गलत है।');
    const unpaidOnline = o.paymentMethod === 'online' && o.paymentStatus === 'unpaid';
    if (unpaidOnline && b.status !== 'cancelled') return bad('ग्राहक ने अभी payment नहीं किया है।');
    set.status = b.status;
    push = { $push: { history: { status: b.status as OrderStatus, at: now } } };
  }
  if (b.paymentStatus !== undefined && b.paymentStatus !== o.paymentStatus) {
    if (!['unpaid', 'paid', 'refunded'].includes(b.paymentStatus as string)) return bad('Payment status गलत है।');
    if (o.paymentMethod === 'online' && !(o.paymentStatus === 'paid' && b.paymentStatus === 'refunded'))
      return bad('Online payment Razorpay खुद मार्क करता है। आप सिर्फ़ Paid को Refunded कर सकते हैं।');
    set.paymentStatus = b.paymentStatus as PaymentStatus;
    if (b.paymentStatus === 'refunded') set.warning = '';
  }
  if (b.trackingInfo !== undefined) set.trackingInfo = str(b.trackingInfo, 300);
  if (b.adminNote !== undefined) set.adminNote = str(b.adminNote, 1000);
  // The status check stops this from overwriting a payment that landed a moment ago.
  const done = await col.findOneAndUpdate({ orderNumber: no, status: o.status, paymentStatus: o.paymentStatus }, { $set: set, ...push }, { returnDocument: 'after' });
  return done ? ok({ order: toAdminOrder(done) }) : bad('यह order अभी-अभी बदला है। पेज reload करें।', 409);
});
