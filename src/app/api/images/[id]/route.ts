import { images, ObjectId } from '@/lib/db';
import { bad, safe } from '@/lib/http';

export const GET = (_: Request, { params }: { params: Promise<{ id: string }> }) => safe(async () => {
  const { id } = await params;
  const img = ObjectId.isValid(id) ? await (await images()).findOne({ _id: new ObjectId(id) }) : null;
  if (!img) return bad('Not found', 404);
  return new Response(new Uint8Array(img.data.buffer), { headers: { 'Content-Type': img.type, 'Cache-Control': 'public, max-age=31536000, immutable', 'X-Content-Type-Options': 'nosniff' } });
});
