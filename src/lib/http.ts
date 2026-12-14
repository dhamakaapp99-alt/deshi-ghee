import 'server-only';
import { NextResponse } from 'next/server';
import { isAdmin } from './auth';

export const bad = (error: string, status = 400) => NextResponse.json({ error }, { status });
export const ok = (data: object = {}) => NextResponse.json({ ok: true, ...data });
export const ipOf = (req: Request) =>
  req.headers.get('x-real-ip') || req.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'local';
export async function body(req: Request): Promise<Record<string, unknown>> {
  try { const b = await req.json(); return b && typeof b === 'object' && !Array.isArray(b) ? b : {}; } catch { return {}; }
}
export const str = (v: unknown, max = 200) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
export function cleanPhone(v: unknown) {
  const d = str(v, 30).replace(/\D/g, '').replace(/^(91|0)(?=\d{10}$)/, '');
  return /^[6-9]\d{9}$/.test(d) ? d : '';
}
/** Wraps an admin route: checks login, and turns crashes into a clean error. */
export function admin<C>(fn: (req: Request, ctx: C) => Promise<Response>) {
  return (req: Request, ctx: C) => safe(async () => (await isAdmin()) ? fn(req, ctx) : bad('फिर से login करें।', 401));
}
export async function safe(fn: () => Promise<Response>) {
  try { return await fn(); } catch (e) { console.error(e); return bad('कुछ गड़बड़ हुई, दोबारा कोशिश करें। / Something went wrong, please try again.', 500); }
}
