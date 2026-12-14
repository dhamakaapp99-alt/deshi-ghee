import Link from 'next/link';
import { formatINR } from '@/data/products';
import { getSettings } from '@/lib/data';
import { orders, reviews } from '@/lib/db';
import { card, h1, STATUS, when } from '@/components/admin/ui';

export default async function Page() {
  const col = await orders();
  // Start of today in India.
  const today = new Date(`${new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' })}T00:00:00+05:30`);
  const [todayCount, waiting, warnings, money, pendingReviews, latest, s] = await Promise.all([
    col.countDocuments({ status: { $nin: ['payment_pending', 'cancelled'] }, createdAt: { $gte: today } }),
    col.countDocuments({ status: { $in: ['new', 'confirmed', 'packed'] } }),
    col.countDocuments({ warning: { $exists: true, $ne: '' } }),
    col.aggregate<{ sum: number }>([{ $match: { status: 'delivered', paymentStatus: 'paid' } }, { $group: { _id: null, sum: { $sum: '$total' } } }]).toArray(),
    (await reviews()).countDocuments({ status: 'pending' }),
    col.find().sort({ createdAt: -1 }).limit(6).toArray(),
    getSettings(),
  ]);
  const todo = [
    warnings > 0 && `${warnings} order में refund करना है। Orders में देखें।`,
    !s.whatsapp && 'Settings में WhatsApp नंबर डालें, तभी orders आपके WhatsApp पर आएँगे।',
    !s.fssai && 'Settings में FSSAI नंबर डालें।',
    !s.policiesPublished && 'Settings में refund और privacy के नियम लिखकर चालू करें।',
  ].filter(Boolean);
  const tiles = [
    ['आज के orders', String(todayCount), '/admin/orders'], ['भेजने बाकी', String(waiting), '/admin/orders'],
    ['पहुँचे orders से मिले', formatINR(money[0]?.sum ?? 0), '/admin/orders'], ['नए reviews', String(pendingReviews), '/admin/reviews'],
  ];
  return (
    <div className="space-y-6">
      <h1 className={h1}>नमस्ते</h1>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {tiles.map(([label, value, href]) => <Link key={label} href={href} className={card}><p className="text-sm text-[#55625B]">{label}</p><p className="mt-1 text-2xl font-semibold text-[#143326] tabular-nums">{value}</p></Link>)}
      </div>
      {todo.length > 0 && <div className="bg-[#F4EFE4] border border-[#D8CCB6] p-5"><p className="font-semibold text-[#143326]">ये काम बाकी हैं</p><ul className="mt-2 list-disc pl-5 text-sm space-y-1">{todo.map((x) => <li key={String(x)}>{x}</li>)}</ul></div>}
      <div className={card}>
        <p className="font-semibold text-[#143326]">नए orders</p>
        {latest.length === 0 && <p className="mt-2 text-sm">अभी कोई order नहीं आया।</p>}
        <ul className="mt-2 divide-y divide-[#E5DEC9]">{latest.map((o) => <li key={o.orderNumber} className="py-3 flex flex-wrap justify-between gap-2 text-sm"><span><b>{o.customerName}</b> · {o.orderNumber} · {when(o.createdAt.toISOString())}</span><span>{STATUS[o.status]} · <b className="tabular-nums">{formatINR(o.total)}</b></span></li>)}</ul>
      </div>
    </div>
  );
}
