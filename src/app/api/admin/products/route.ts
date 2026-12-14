import { randomBytes } from 'crypto';
import { products } from '@/lib/db';
import { admin, bad, body, ok } from '@/lib/http';
import { readProduct } from '@/lib/product-input';

export const POST = admin(async (req: Request) => {
  const p = readProduct(await body(req));
  if (typeof p === 'string') return bad(p);
  const slug = p.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50) || 'product';
  const id = `${slug}-${randomBytes(3).toString('hex')}`;
  await (await products()).insertOne({ ...p, id }, { ignoreUndefined: true });
  return ok({ id });
});
