import 'server-only';
import { createHmac, createHash, timingSafeEqual } from 'crypto';
import { cookies } from 'next/headers';

const COOKIE = 'mg_admin';
const HOURS = 12;

const same = (a: string, b: string) =>
  timingSafeEqual(createHash('sha256').update(a).digest(), createHash('sha256').update(b).digest());

function sign(data: string) {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) throw new Error('SESSION_SECRET must be at least 32 characters');
  // The password is part of the key, so changing it logs everyone out.
  return createHmac('sha256', secret + (process.env.ADMIN_PASSWORD || '')).update(data).digest('hex');
}
export function passwordOk(user: string, pass: string) {
  const u = process.env.ADMIN_USERNAME, p = process.env.ADMIN_PASSWORD;
  if (!u || !p) return false;
  return Boolean(Number(same(user, u)) & Number(same(pass, p)));
}
export async function startSession() {
  const exp = String(Date.now() + HOURS * 3600_000);
  (await cookies()).set(COOKIE, `${exp}.${sign(exp)}`, {
    httpOnly: true, sameSite: 'strict', path: '/', maxAge: HOURS * 3600,
    secure: process.env.NODE_ENV === 'production' && !process.env.NEXT_PUBLIC_SITE_URL?.startsWith('http://localhost'),
  });
}
export async function endSession() { (await cookies()).delete(COOKIE); }
export async function isAdmin(): Promise<boolean> {
  const [exp, sig] = ((await cookies()).get(COOKIE)?.value ?? '').split('.');
  return Boolean(exp && sig && Number(exp) > Date.now() && same(sig, sign(exp)));
}
