import { redirect } from 'next/navigation';
import { LoginForm } from '@/components/admin/LoginForm';
import { isAdmin } from '@/lib/auth';

export const dynamic = 'force-dynamic';
export default async function Page() {
  if (await isAdmin()) redirect('/admin');
  return <LoginForm />;
}
