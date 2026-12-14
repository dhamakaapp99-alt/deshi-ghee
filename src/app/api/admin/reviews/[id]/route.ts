import { ObjectId, reviews } from '@/lib/db';
import { admin, bad, body, ok } from '@/lib/http';

type Ctx = { params: Promise<{ id: string }> };
export const PATCH = admin(async (req: Request, { params }: Ctx) => {
  const { id } = await params, { status } = await body(req);
  if (!ObjectId.isValid(id) || !['approved', 'rejected', 'pending'].includes(status as string)) return bad('Bad request.');
  await (await reviews()).updateOne({ _id: new ObjectId(id) }, { $set: { status: status as 'approved' } });
  return ok();
});
export const DELETE = admin(async (_: Request, { params }: Ctx) => {
  const { id } = await params;
  if (!ObjectId.isValid(id)) return bad('Bad request.');
  await (await reviews()).deleteOne({ _id: new ObjectId(id) });
  return ok();
});
