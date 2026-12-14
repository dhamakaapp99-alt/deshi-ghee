import { endSession } from '@/lib/auth';
import { ok } from '@/lib/http';
export const POST = async () => { await endSession(); return ok(); };
