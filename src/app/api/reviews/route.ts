import { MongoServerError } from 'mongodb';
import { allowHit, orders, products, reviews } from '@/lib/db';
import { bad, body, cleanPhone, ipOf, ok, safe, str } from '@/lib/http';

export const POST = (req: Request) => safe(async () => {
  if (!(await allowHit(`review:${ipOf(req)}`, 5, 3600))) return bad('थोड़ी देर बाद कोशिश करें। / Please try later.', 429);
  const b = await body(req);
  const name = str(b.name, 60), city = str(b.city, 60), text = str(b.text, 800), productId = str(b.productId), rating = Number(b.rating);
  if (name.length < 2) return bad('अपना नाम लिखें। / Please enter your name.');
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) return bad('1 से 5 तारे चुनें। / Choose 1 to 5 stars.');
  if (text.length < 5) return bad('दो-चार शब्द लिखें। / Please write a few words.');
  if (!(await (await products()).findOne({ id: productId, active: true }))) return bad('जार चुनें। / Please choose a product.');
  // "Verified buyer" only when the order really exists, was delivered and contains this product.
  const orderNumber = str(b.orderNumber, 20).toUpperCase().replace(/^#/, ''), phone = cleanPhone(b.phone);
  let verified = false;
  if (orderNumber || str(b.phone)) {
    const o = orderNumber && phone ? await (await orders()).findOne({ orderNumber, phone, status: 'delivered', 'items.productId': productId }) : null;
    if (!o) return bad('यह order अभी पहुँचा नहीं या जानकारी मेल नहीं खाती। Order के खाने ख़ाली भी छोड़ सकते हैं। / Order not delivered yet or details do not match. You can leave the order boxes empty.');
    verified = true;
  }
  try {
    await (await reviews()).insertOne({ name, city, text, productId, rating, verified, status: 'pending', createdAt: new Date(), ...(verified ? { orderNumber } : {}) });
  } catch (e) {
    if (e instanceof MongoServerError && e.code === 11000) return bad('इस order का review पहले ही दिया जा चुका है। / Already reviewed for this order.');
    throw e;
  }
  return ok();
});
