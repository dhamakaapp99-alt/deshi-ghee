import 'server-only';
import { createHmac, timingSafeEqual } from 'crypto';
import { orders, type OrderDoc } from './db';

const keyId = () => process.env.RAZORPAY_KEY_ID || '';
const keySecret = () => process.env.RAZORPAY_KEY_SECRET || '';
/** Razorpay is switched off for now. It needs this flag as well as the keys. */
export const razorpayReady = () => process.env.RAZORPAY_ENABLED === 'true' && Boolean(keyId() && keySecret());
export const razorpayKeyId = keyId;

async function call<T>(path: string, body?: unknown): Promise<T> {
  const res = await fetch(`https://api.razorpay.com/v1${path}`, {
    method: body ? 'POST' : 'GET',
    headers: { Authorization: 'Basic ' + Buffer.from(`${keyId()}:${keySecret()}`).toString('base64'), 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined, cache: 'no-store', signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw new Error(`Razorpay ${path} failed: ${res.status} ${await res.text()}`);
  return res.json() as Promise<T>;
}
export const createRazorpayOrder = (rupees: number, receipt: string) =>
  call<{ id: string }>('/orders', { amount: Math.round(rupees * 100), currency: 'INR', receipt, notes: { receipt } });

function sameHmac(data: string, secret: string, given: string) {
  const a = Buffer.from(createHmac('sha256', secret).update(data).digest('hex'));
  const b = Buffer.from(given);
  return a.length === b.length && timingSafeEqual(a, b);
}
export const checkPaymentSignature = (orderId: string, paymentId: string, sig: string) =>
  sameHmac(`${orderId}|${paymentId}`, keySecret(), sig);
export function checkWebhookSignature(raw: string, sig: string) {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  return Boolean(secret) && sameHmac(raw, secret!, sig);
}

interface Payment { id: string; status: string; amount: number; currency: string; order_id: string }

/** Asks Razorpay itself whether the money arrived, then marks the order paid. Safe to call twice. */
export async function settlePayment(order: OrderDoc, paymentId: string): Promise<boolean> {
  if (!/^pay_[A-Za-z0-9]+$/.test(paymentId)) return false;
  const amount = Math.round(order.total * 100);
  let p = await call<Payment>(`/payments/${paymentId}`);
  if (p.order_id !== order.razorpayOrderId || p.amount !== amount || p.currency !== 'INR') return false;
  if (p.status === 'authorized') {
    try { p = await call<Payment>(`/payments/${paymentId}/capture`, { amount, currency: 'INR' }); }
    catch { p = await call<Payment>(`/payments/${paymentId}`); } // someone else captured it first
  }
  if (p.status !== 'captured') return false;
  const col = await orders(), now = new Date();
  const done = await col.updateOne(
    { orderNumber: order.orderNumber, paymentStatus: 'unpaid', status: 'payment_pending' },
    { $set: { paymentStatus: 'paid', status: 'new', razorpayPaymentId: paymentId, updatedAt: now }, $push: { history: { status: 'new', at: now } } },
  );
  if (!done.modifiedCount) {
    // Money arrived after the order was cancelled: keep the order cancelled but tell the admin to refund.
    await col.updateOne({ orderNumber: order.orderNumber, paymentStatus: 'unpaid' },
      { $set: { paymentStatus: 'paid', razorpayPaymentId: paymentId, updatedAt: now, warning: 'इस order के cancel होने के बाद payment आया। Razorpay में refund कर दें।' } });
  }
  return true;
}
