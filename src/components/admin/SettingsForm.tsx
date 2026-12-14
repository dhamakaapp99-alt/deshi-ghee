'use client';
import React, { useState } from 'react';
import { postJson } from '@/lib/client';
import type { PublicSettings } from '@/lib/types';
import { btn, card, h1, input } from './ui';

export function SettingsForm({ start }: { start: PublicSettings }) {
  const [s, setS] = useState(start);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMsg('');
    try { await postJson('/api/admin/settings', s, 'PUT'); setMsg('Save हो गया।'); }
    catch (err) { setMsg((err as Error).message); }
    finally { setBusy(false); }
  };
  const text = (k: 'whatsapp' | 'phone' | 'email' | 'fssai' | 'businessAddress', label: string) => (
    <label className="block text-sm">{label}<input className={`${input} mt-1`} value={s[k]} onChange={(e) => setS({ ...s, [k]: e.target.value })} /></label>
  );
  const num = (k: 'freeShippingThreshold' | 'shippingFee', label: string) => (
    <label className="block text-sm">{label}<input type="number" min={0} className={`${input} mt-1`} value={s[k]} onChange={(e) => setS({ ...s, [k]: Number(e.target.value) })} /></label>
  );
  const long = (k: 'returnPolicy' | 'shippingPolicy' | 'privacyPolicy' | 'terms', label: string) => (
    <label className="block text-sm">{label}<textarea rows={5} className={`${input} mt-1`} value={s[k]} onChange={(e) => setS({ ...s, [k]: e.target.value })} /></label>
  );
  return (
    <form onSubmit={save} className="space-y-5 max-w-3xl">
      <h1 className={h1}>Settings</h1>
      <div className={`${card} space-y-4`}>
        <b>पैसे और डिलीवरी</b>
        <div className="grid sm:grid-cols-2 gap-3">{num('freeShippingThreshold', 'इतने ₹ पर डिलीवरी फ़्री')}{num('shippingFee', 'वरना डिलीवरी ₹')}</div>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={s.codEnabled} onChange={(e) => setS({ ...s, codEnabled: e.target.checked })} />घर पर cash / UPI चालू</label>
        <p className="text-sm">Razorpay: <b>{s.onlinePayment ? 'चालू है' : 'बंद है'}</b></p>
      </div>
      <div className={`${card} space-y-4`}>
        <b>संपर्क</b>
        <div className="grid sm:grid-cols-2 gap-3">{text('whatsapp', 'WhatsApp नंबर (orders यहाँ आएँगे)')}{text('phone', 'फ़ोन नंबर')}{text('email', 'Email')}{text('fssai', 'FSSAI नंबर (14 अंक)')}</div>
        {text('businessAddress', 'पता')}
      </div>
      <div className={`${card} space-y-4`}>
        <b>नियम</b>
        {long('returnPolicy', 'वापसी और refund')}{long('shippingPolicy', 'डिलीवरी')}{long('privacyPolicy', 'प्राइवेसी')}{long('terms', 'नियम और शर्तें')}
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={s.policiesPublished} onChange={(e) => setS({ ...s, policiesPublished: e.target.checked })} />दुकान पर दिखाएँ</label>
      </div>
      <button disabled={busy} className={btn}>Save करें</button><span role="status" className="ml-3 text-sm">{msg}</span>
    </form>
  );
}
