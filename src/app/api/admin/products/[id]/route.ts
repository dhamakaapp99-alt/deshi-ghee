import { products } from '@/lib/db';
import { admin, bad, body, ok } from '@/lib/http';
import { readProduct } from '@/lib/product-input';

type Ctx = { params: Promise<{ id: string }> };
export const PUT = admin(async (req: Request, { params }: Ctx) => {
  const p = readProduct(await body(req));
  if (typeof p === 'string') return bad(p);
  const { id } = await params;
  const r = await (await products()).replaceOne({ id }, { ...p, id }, { ignoreUndefined: true });
  return r.matchedCount ? ok() : bad('Product नहीं मिला।', 404);
});
export const DELETE = admin(async (_: Request, { params }: Ctx) => {
  await (await products()).deleteOne({ id: (await params).id });
  return ok();
});
