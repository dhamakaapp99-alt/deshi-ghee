import { randomInt } from 'crypto';
import { MongoServerError } from 'mongodb';
import { allowHit, orders, products, type OrderDoc } from '@/lib/db';
import { getSettings, shippingFor, toCustomerOrder } from '@/lib/data';
import { bad, body, cleanPhone, ipOf, ok, safe, str } from '@/lib/http';
import { createRazorpayOrder, razorpayKeyId, razorpayReady } from '@/lib/razorpay';
import type { OrderItem, PaymentMethod } from '@/lib/types';

const LETTERS = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
const newNumber = () => 'MG-' + Array.from({ length: 7 }, () => LETTERS[randomInt(LETTERS.length)]).join('');

async function reply(order: OrderDoc) {
  if (order.paymentMethod === 'online' && order.status === 'payment_pending') {
    if (!order.razorpayOrderId) {
      const rp = await createRazorpayOrder(order.total, order.orderNumber);
      const col = await orders();
      await col.updateOne({ orderNumber: order.orderNumber, razorpayOrderId: { $exists: false } }, { $set: { razorpayOrderId: rp.id } });
      order = (await col.findOne({ orderNumber: order.orderNumber }))!;
    }
    return ok({ order: toCustomerOrder(order), razorpay: { key: razorpayKeyId(), orderId: order.razorpayOrderId, amount: Math.round(order.total * 100) } });
  }
  return ok({ order: toCustomerOrder(order) });
}

export const POST = (req: Request) => safe(async () => {
  const b = await body(req);
  const clientKey = str(b.clientKey, 64);
  if (!/^[0-9a-f-]{36}$/.test(clientKey)) return bad('Bad request.');
  if (!(await allowHit(`order:${ipOf(req)}`, 20, 3600))) return bad('बहुत ज़्यादा orders। थोड़ी देर बाद कोशिश करें। / Too many orders, try later.', 429);
  const col = await orders();
  // Same button pressed twice, or a retry after a network drop: give back the same order.
  const existing = await col.findOne({ clientKey });
  if (existing?.status === 'cancelled') return bad('यह order cancel हो चुका है। पेज reload करें। / This order was cancelled, please reload.', 409);
  if (existing) return reply(existing);

  const customerName = str(b.customerName, 80), phone = cleanPhone(b.phone), address = str(b.address, 400);
  const city = str(b.city, 80), pinCode = str(b.pinCode, 10), paymentMethod = str(b.paymentMethod, 10) as PaymentMethod;
  if (customerName.length < 2 || !phone || address.length < 8 || city.length < 2 || !/^[1-9]\d{5}$/.test(pinCode))
    return bad('नाम, मोबाइल, पता और पिन कोड जाँच लें। / Please check your name, mobile, address and PIN code.');

  const settings = await getSettings();
  if (paymentMethod === 'online' ? !razorpayReady() : !(['cod', 'upi'].includes(paymentMethod) && settings.codEnabled))
    return bad('यह payment तरीका अभी बंद है। / This payment method is not available.');

  const wanted = new Map<string, number>();
  if (!Array.isArray(b.items) || !b.items.length || b.items.length > 50) return bad('Your bag is empty.');
  for (const i of b.items as { productId?: unknown; quantity?: unknown }[]) {
    const id = str(i?.productId), q = Number(i?.quantity);
    if (!id || !Number.isInteger(q) || q < 1) return bad('Your bag has a wrong item.');
    wanted.set(id, (wanted.get(id) ?? 0) + q);
  }
  if ([...wanted.values()].some((q) => q > 20)) return bad('You can order up to 20 of each jar.');
  const found = await (await products()).find({ id: { $in: [...wanted.keys()] }, active: true, inStock: true }).toArray();
  if (found.length !== wanted.size) return bad('थैले का कोई सामान ख़त्म हो गया है। पेज reload करें। / An item is out of stock, please reload.', 409);

  // Prices always come from the database, never from the browser.
  const items: OrderItem[] = found.map((p) => ({ productId: p.id, name: p.name, nameHi: p.hi?.name, netVolume: p.netVolume, price: p.price, quantity: wanted.get(p.id)!, image: p.primaryImage }));
  const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
  const shippingFee = shippingFor(subtotal, settings), total = subtotal + shippingFee;
  if (Number(b.expectedTotal) !== total) return bad('दाम बदल गया है। पेज reload करके फिर देखें। / The price has changed, please reload.', 409);

  const now = new Date(), status = paymentMethod === 'online' ? 'payment_pending' as const : 'new' as const;
  for (let attempt = 0; ; attempt++) {
    const doc: OrderDoc = { orderNumber: newNumber(), clientKey, customerName, phone, address, city, pinCode, paymentMethod,
      paymentStatus: 'unpaid', status, items, subtotal, shippingFee, total, createdAt: now, updatedAt: now, history: [{ status, at: now }] };
    try { await col.insertOne(doc); return await reply(doc); }
    catch (e) {
      if (!(e instanceof MongoServerError && e.code === 11000)) throw e;
      const twin = await col.findOne({ clientKey });
      if (twin) return reply(twin);
      if (attempt > 3) throw e;
    }
  }
});
