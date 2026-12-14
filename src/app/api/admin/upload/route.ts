import { Binary, images } from '@/lib/db';
import { admin, bad, ok } from '@/lib/http';

const typeOf = (b: Buffer) =>
  b.subarray(0, 3).toString('hex') === 'ffd8ff' ? 'image/jpeg'
  : b.subarray(0, 8).toString('hex') === '89504e470d0a1a0a' ? 'image/png'
  : b.subarray(0, 4).toString() === 'RIFF' && b.subarray(8, 12).toString() === 'WEBP' ? 'image/webp' : '';

export const POST = admin(async (req: Request) => {
  const file = (await req.formData()).get('file');
  if (!(file instanceof File)) return bad('फोटो चुनें।');
  if (file.size > 4 * 1024 * 1024) return bad('फोटो 4 MB से छोटी होनी चाहिए।');
  const buf = Buffer.from(await file.arrayBuffer()), type = typeOf(buf);
  if (!type) return bad('सिर्फ़ JPG, PNG या WebP फोटो चलेगी।');
  const r = await (await images()).insertOne({ data: new Binary(buf), type, createdAt: new Date() });
  return ok({ url: `/api/images/${r.insertedId}` });
});
