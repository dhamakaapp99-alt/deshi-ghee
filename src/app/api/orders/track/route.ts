import { allowHit, orders } from '@/lib/db';
import { toTracked } from '@/lib/data';
import { bad, body, cleanPhone, ipOf, ok, safe, str } from '@/lib/http';

export const POST = (req: Request) => safe(async () => {
  if (!(await allowHit(`track:${ipOf(req)}`, 20, 900))) return bad('15 मिनट बाद कोशिश करें। / Please wait 15 minutes.', 429);
  const b = await body(req);
  const orderNumber = str(b.orderNumber, 20).toUpperCase().replace(/^#/, ''), phone = cleanPhone(b.phone);
  const o = orderNumber && phone ? await (await orders()).findOne({ orderNumber, phone }) : null;
  return o ? ok({ order: toTracked(o) }) : bad('इस नंबर से कोई order नहीं मिला। / No order found with these details.', 404);
});
