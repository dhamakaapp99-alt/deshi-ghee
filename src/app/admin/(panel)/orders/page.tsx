import Link from 'next/link';
import type { Filter } from 'mongodb';
import { OrderList } from '@/components/admin/OrderList';
import { h1, input, btn, btnLight, STATUS } from '@/components/admin/ui';
import { toAdminOrder } from '@/lib/data';
import { orders, type OrderDoc } from '@/lib/db';
import type { OrderStatus } from '@/lib/types';

const SIZE = 25;
export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const one = (k: string) => (typeof sp[k] === 'string' ? (sp[k] as string).trim().slice(0, 60) : '');
  const q = one('q'), status = one('status'), page = Math.max(1, Math.floor(Number(one('page'))) || 1);
  const filter: Filter<OrderDoc> = {};
  if (Object.hasOwn(STATUS, status)) filter.status = status as OrderStatus;
  if (q) {
    const re = { $regex: q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
    filter.$or = [{ orderNumber: re }, { phone: re }, { customerName: re }, { city: re }];
  }
  const col = await orders();
  const [list, total] = await Promise.all([col.find(filter).sort({ createdAt: -1 }).skip((page - 1) * SIZE).limit(SIZE).toArray(), col.countDocuments(filter)]);
  const link = (p: number) => `/admin/orders?${new URLSearchParams({ q, status, page: String(p) })}`;
  return (
    <div className="space-y-5">
      <h1 className={h1}>Orders ({total})</h1>
      <form className="flex flex-wrap gap-3">
        <input name="q" defaultValue={q} aria-label="खोजें" placeholder="नाम, मोबाइल, order नंबर" className={`${input} sm:max-w-xs`} />
        <select name="status" aria-label="Status" defaultValue={status} className={`${input} sm:max-w-44`}><option value="">सारे</option>{Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        <button className={btn}>खोजें</button>
      </form>
      <OrderList key={`${q}|${status}|${page}`} initial={list.map(toAdminOrder)} />
      <div className="flex gap-3">
        {page > 1 && <Link href={link(page - 1)} className={`${btnLight} inline-flex items-center`}>पीछे</Link>}
        {page * SIZE < total && <Link href={link(page + 1)} className={`${btnLight} inline-flex items-center`}>आगे</Link>}
      </div>
    </div>
  );
}
