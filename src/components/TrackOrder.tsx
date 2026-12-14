'use client';
import React, { useState } from 'react';
import { Check } from 'lucide-react';
import { formatINR } from '../data/products';
import { postJson } from '../lib/client';
import type { OrderStatus, TrackedOrder } from '../lib/types';
import { useSite } from './SiteContext';

const STEPS: { id: OrderStatus; en: string; hi: string }[] = [
  { id: 'new', en: 'Order received', hi: 'Order मिल गया' },
  { id: 'confirmed', en: 'Confirmed', hi: 'Order पक्का' },
  { id: 'packed', en: 'Packed', hi: 'पैक हो गया' },
  { id: 'shipped', en: 'On the way', hi: 'रास्ते में है' },
  { id: 'delivered', en: 'Delivered', hi: 'घर पहुँच गया' },
];
const input = 'w-full h-12 px-3.5 bg-[#FFFFFF] border border-[#D8CCB6] text-base text-[#143326]';

export function TrackOrder() {
  const { t, lang } = useSite();
  const [no, setNo] = useState('');
  const [phone, setPhone] = useState('');
  const [order, setOrder] = useState<TrackedOrder | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const find = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    setOrder(null);
    try { setOrder((await postJson<{ order: TrackedOrder }>('/api/orders/track', { orderNumber: no, phone })).order); }
    catch (err) { setError((err as Error).message); }
    finally { setBusy(false); }
  };
  const at = order ? STEPS.findIndex((s) => s.id === order.status) : -1;
  const pay = order && (order.paymentStatus === 'paid' ? t('Paid', 'पैसे मिल गए')
    : order.paymentStatus === 'refunded' ? t('Refunded', 'पैसे वापस हो गए')
    : order.paymentMethod === 'online' ? t('Payment not received', 'Payment नहीं मिला') : t('Pay on delivery', 'सामान मिलने पर दें'));

  return (
    <>
      <h1 className="font-display text-4xl font-semibold text-[#143326]">{t('Track Your Order', 'Order कहाँ पहुँचा')}</h1>
      <form onSubmit={find} className="mt-8 grid sm:grid-cols-2 gap-4">
        <label className="text-sm font-medium text-[#2C3A33]">{t('Order number', 'Order नंबर')}
          <input className={`${input} mt-1.5`} required value={no} onChange={(e) => setNo(e.target.value)} placeholder="MG-XXXXXXX" /></label>
        <label className="text-sm font-medium text-[#2C3A33]">{t('Mobile number', 'मोबाइल नंबर')}
          <input className={`${input} mt-1.5`} type="tel" required value={phone} onChange={(e) => setPhone(e.target.value)} /></label>
        <button disabled={busy} className="sm:col-span-2 h-12 bg-[#143326] text-[#FAF8F3] font-medium disabled:opacity-60 cursor-pointer">{busy ? t('Please wait…', 'रुकिए…') : t('Find my order', 'मेरा order देखें')}</button>
      </form>
      {error && <p role="alert" className="mt-5 p-3.5 bg-[#FDF2F0] border border-[#D9A79C] text-sm text-[#7A2315]">{error}</p>}
      {order && (
        <div className="mt-8 p-5 sm:p-8 bg-[#FFFFFF] border border-[#E5DEC9]">
          <p className="font-semibold text-[#143326] tabular-nums">#{order.orderNumber}</p>
          {order.status === 'cancelled' && <p className="mt-4 font-semibold text-[#7A2315]">{t('This order was cancelled.', 'यह order रद्द हो गया है।')}</p>}
          {order.status === 'payment_pending' && <p className="mt-4 font-semibold text-[#9E6E1E]">{t('Waiting for your payment.', 'Payment का इंतज़ार है।')}</p>}
          {at >= 0 && (
            <ol className="mt-5 space-y-4">
              {STEPS.map((s, i) => {
                const when = order.history.filter((h) => h.status === s.id).at(-1);
                return (
                  <li key={s.id} className={`flex items-center gap-3 ${i <= at ? 'text-[#143326] font-semibold' : 'text-[#6E7A73]'}`}>
                    <span className={`w-7 h-7 rounded-full inline-flex items-center justify-center border ${i <= at ? 'bg-[#143326] border-[#143326] text-[#FAF8F3]' : 'border-[#D8CCB6]'}`}>{i <= at && <Check className="w-4 h-4" />}</span>
                    <span>{t(s.en, s.hi)}</span>
                    {when && i <= at && <span className="text-xs font-normal text-[#55625B]">{new Date(when.at).toLocaleString(lang === 'hi' ? 'hi-IN' : 'en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kolkata' })}</span>}
                  </li>
                );
              })}
            </ol>
          )}
          {order.trackingInfo && <p className="mt-6 p-3.5 bg-[#F4EFE4] text-sm break-words">{t('Courier:', 'Courier:')} {order.trackingInfo}</p>}
          <ul className="mt-6 pt-5 border-t border-[#E5DEC9] space-y-2 text-sm">
            {order.items.map((i) => <li key={i.productId} className="flex justify-between gap-4"><span>{t(i.name, i.nameHi || i.name)} × {i.quantity}</span><span className="tabular-nums">{formatINR(i.price * i.quantity)}</span></li>)}
            <li className="flex justify-between font-semibold text-[#143326] pt-2"><span>{t('Total', 'कुल')} ({pay})</span><span className="tabular-nums">{formatINR(order.total)}</span></li>
          </ul>
        </div>
      )}
    </>
  );
}
