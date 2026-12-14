'use client';
import React, { useState } from 'react';
import { formatINR } from '@/data/products';
import { postJson } from '@/lib/client';
import type { AdminOrder } from '@/lib/types';
import { btn, btnLight, card, input, METHOD, PAY, STATUS, when } from './ui';

export function OrderList({ initial }: { initial: AdminOrder[] }) {
  if (!initial.length) return <p className={card}>कोई order नहीं मिला।</p>;
  return <div className="space-y-4">{initial.map((o) => <OrderCard key={o.orderNumber} initial={o} />)}</div>;
}

function OrderCard({ initial }: { initial: AdminOrder }) {
  const [o, setO] = useState(initial);
  const [open, setOpen] = useState(false);
  const [tracking, setTracking] = useState(o.trackingInfo);
  const [note, setNote] = useState(o.adminNote);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  const save = async (change: object) => {
    setBusy(true);
    setMsg('');
    try { setO((await postJson<{ order: AdminOrder }>(`/api/admin/orders/${o.orderNumber}`, change, 'PATCH')).order); setMsg('Save हो गया।'); }
    catch (e) { setMsg((e as Error).message); }
    finally { setBusy(false); }
  };
  const changePay = (v: string) => {
    if (v === 'refunded' && !confirm('यहाँ से पैसे वापस नहीं जाते। क्या आपने ग्राहक को पैसे लौटा दिए हैं?')) return;
    save({ paymentStatus: v });
  };
  const address = `${o.customerName}\n${o.address}\n${o.city} - ${o.pinCode}\nMobile: ${o.phone}`;
  const onlineUnpaid = o.paymentMethod === 'online' && o.paymentStatus === 'unpaid';
  const wa = `https://wa.me/91${o.phone}?text=${encodeURIComponent(`नमस्ते ${o.customerName} जी, आपका मेवाती घी का order ${o.orderNumber} (${formatINR(o.total)}) मिला है।`)}`;
  return (
    <article className={card}>
      <button onClick={() => setOpen(!open)} aria-expanded={open} className="w-full text-left flex flex-wrap items-center justify-between gap-3 cursor-pointer">
        <span><b className="text-[#143326]">{o.customerName}</b> · {o.city}<span className="block text-xs text-[#55625B] tabular-nums">{o.orderNumber} · {when(o.createdAt)}</span></span>
        <span className="text-sm text-right"><b className="tabular-nums">{formatINR(o.total)}</b><span className="block text-xs">{STATUS[o.status]} · {METHOD[o.paymentMethod]} · {PAY[o.paymentStatus]}</span></span>
      </button>
      {o.warning && <p className="mt-3 p-3 bg-[#FDF2F0] border border-[#D9A79C] text-sm text-[#7A2315]">{o.warning}</p>}
      {open && (
        <div className="mt-5 pt-5 border-t border-[#E5DEC9] grid md:grid-cols-2 gap-6 text-sm">
          <div className="space-y-4">
            <p className="whitespace-pre-line break-words">{address}</p>
            <div className="flex flex-wrap gap-2">
              <a href={`tel:+91${o.phone}`} className={`${btnLight} inline-flex items-center`}>Call करें</a>
              <a href={wa} target="_blank" rel="noopener noreferrer" className={`${btnLight} inline-flex items-center`}>WhatsApp</a>
              <button onClick={async () => { try { await navigator.clipboard.writeText(address); setMsg('पता copy हो गया।'); } catch { setMsg('Copy नहीं हुआ।'); } }} className={btnLight}>पता copy करें</button>
            </div>
            <ul className="space-y-1.5">
              {o.items.map((i) => <li key={i.productId} className="flex justify-between gap-4"><span>{i.name} × {i.quantity}</span><span className="tabular-nums">{formatINR(i.price * i.quantity)}</span></li>)}
              <li className="flex justify-between"><span>डिलीवरी</span><span className="tabular-nums">{formatINR(o.shippingFee)}</span></li>
              <li className="flex justify-between font-semibold"><span>कुल</span><span className="tabular-nums">{formatINR(o.total)}</span></li>
            </ul>
            {o.razorpayPaymentId && <p className="text-xs">Razorpay ID: {o.razorpayPaymentId}</p>}
          </div>
          <div className="space-y-4">
            <label className="block">Order कहाँ तक पहुँचा
              <select className={`${input} mt-1`} disabled={busy} value={o.status} onChange={(e) => { if (e.target.value !== 'cancelled' || confirm('Order रद्द करना है?')) save({ status: e.target.value }); }}>
                {Object.entries(STATUS).filter(([k]) => k === o.status || (onlineUnpaid ? k === 'cancelled' : k !== 'payment_pending')).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </label>
            <label className="block">पैसे
              <select className={`${input} mt-1`} disabled={busy || (o.paymentMethod === 'online' && o.paymentStatus !== 'paid')} value={o.paymentStatus} onChange={(e) => changePay(e.target.value)}>
                {Object.entries(PAY).filter(([k]) => o.paymentMethod !== 'online' || k !== 'unpaid' || o.paymentStatus === 'unpaid').map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </label>
            <label className="block">Courier और tracking नंबर (ग्राहक को दिखेगा)<input className={`${input} mt-1`} maxLength={300} value={tracking} onChange={(e) => setTracking(e.target.value)} /></label>
            <label className="block">अपना नोट (ग्राहक को नहीं दिखेगा)<textarea className={`${input} mt-1`} maxLength={1000} rows={2} value={note} onChange={(e) => setNote(e.target.value)} /></label>
            <button disabled={busy} onClick={() => save({ trackingInfo: tracking, adminNote: note })} className={btn}>Save करें</button>
            <span role="status" className="ml-3">{msg}</span>
          </div>
        </div>
      )}
    </article>
  );
}
