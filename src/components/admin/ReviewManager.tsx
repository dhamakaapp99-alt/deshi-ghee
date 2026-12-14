'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { postJson } from '@/lib/client';
import type { Review } from '@/lib/types';
import { StarRow } from '../Stars';
import { btn, btnLight, card, h1, when } from './ui';

const LABEL = { pending: 'जाँचना बाकी', approved: 'दुकान पर है', rejected: 'छिपाया हुआ' };
export function ReviewManager({ list, names }: { list: Review[]; names: Record<string, string> }) {
  const router = useRouter();
  const [msg, setMsg] = useState('');
  const act = async (id: string, data: object, method: string) => {
    try { await postJson(`/api/admin/reviews/${id}`, data, method); setMsg('Save हो गया।'); router.refresh(); }
    catch (e) { setMsg((e as Error).message); }
  };
  const order = { pending: 0, approved: 1, rejected: 2 };
  return (
    <div className="space-y-5">
      <h1 className={h1}>Reviews</h1>
      {msg && <p role="status" className="text-sm">{msg}</p>}
      {!list.length && <p className={card}>अभी कोई review नहीं आया।</p>}
      {[...list].sort((a, b) => order[a.status] - order[b.status]).map((r) => (
        <article key={r.id} className={`${card} space-y-2 text-sm`}>
          <div className="flex flex-wrap justify-between gap-2"><span><b>{r.name}</b>{r.city && `, ${r.city}`}{r.verified && ' · पक्का ग्राहक'}</span><b>{LABEL[r.status]}</b></div>
          <StarRow value={r.rating} />
          <p className="whitespace-pre-line break-words">{r.text}</p>
          <p className="text-xs text-[#55625B]">{names[r.productId] ?? r.productId} · {when(r.createdAt)}</p>
          <div className="flex flex-wrap gap-2 pt-1">
            {r.status !== 'approved' && <button className={btn} onClick={() => act(r.id, { status: 'approved' }, 'PATCH')}>दुकान पर दिखाएँ</button>}
            {r.status !== 'rejected' && <button className={btnLight} onClick={() => act(r.id, { status: 'rejected' }, 'PATCH')}>छिपाएँ</button>}
            <button className={`${btnLight} text-[#8C2D19]`} onClick={() => confirm('यह review हमेशा के लिए हटाना है?') && act(r.id, {}, 'DELETE')}>हटाएँ</button>
          </div>
        </article>
      ))}
    </div>
  );
}
