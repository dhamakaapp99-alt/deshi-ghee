import { allowHit } from '@/lib/db';
import { passwordOk, startSession } from '@/lib/auth';
import { bad, body, ipOf, ok, safe, str } from '@/lib/http';

export const POST = (req: Request) => safe(async () => {
  if (!(await allowHit(`login:${ipOf(req)}`, 8, 900))) return bad('बहुत बार गलत। 15 मिनट बाद कोशिश करें।', 429);
  const b = await body(req);
  if (!passwordOk(str(b.username), str(b.password))) return bad('Username या password गलत है।', 401);
  await startSession();
  return ok();
});
