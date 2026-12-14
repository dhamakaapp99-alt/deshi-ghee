'use client';
import type { ConfirmedOrder } from './types';

/** Works on plain http too, where crypto.randomUUID is missing. */
export function newKey() {
  const h = Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join('');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

export async function postJson<T = unknown>(url: string, data: unknown, method = 'POST'): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
  } catch {
    throw new Error('Internet की दिक्कत है। दोबारा कोशिश करें। / Network problem, please try again.');
  }
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.error || 'कुछ गड़बड़ हुई। / Something went wrong.');
  return json as T;
}

interface RazorpayResult { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }
declare global {
  interface Window { Razorpay?: new (options: object) => { open(): void } }
}

function loadScript() {
  if (window.Razorpay) return Promise.resolve();
  return new Promise<void>((resolve, reject) => {
    const s = document.createElement('script');
    s.src = 'https://checkout.razorpay.com/v1/checkout.js';
    s.onload = () => resolve();
    s.onerror = () => { s.remove(); reject(new Error('Razorpay नहीं खुला। Internet जाँचें। / Could not open Razorpay.')); };
    document.body.appendChild(s);
  });
}

/** Opens the Razorpay window. Gives null when the customer closes it without paying. */
export async function openRazorpay(rp: { key: string; orderId: string; amount: number }, order: ConfirmedOrder): Promise<RazorpayResult | null> {
  await loadScript();
  return new Promise((resolve) => {
    new window.Razorpay!({
      key: rp.key, order_id: rp.orderId, amount: rp.amount, currency: 'INR', name: 'Mewati Ghee', description: order.orderNumber,
      prefill: { name: order.customerName, contact: `+91${order.phone}` }, theme: { color: '#143326' },
      handler: (r: RazorpayResult) => resolve(r), modal: { ondismiss: () => resolve(null) },
    }).open();
  });
}
