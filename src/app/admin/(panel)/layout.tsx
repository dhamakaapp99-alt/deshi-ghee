import { redirect } from 'next/navigation';
import { AdminNav } from '@/components/admin/AdminNav';
import { isAdmin } from '@/lib/auth';

export const dynamic = 'force-dynamic';
export default async function Layout({ children }: { children: React.ReactNode }) {
  if (!(await isAdmin())) redirect('/admin/login');
  return <div className="min-h-screen lg:flex"><AdminNav /><main className="flex-1 min-w-0 p-4 sm:p-8 max-w-[1200px]">{children}</main></div>;
}
