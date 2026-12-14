'use client';
import React, { useState } from 'react';
import { BadgeCheck, Star } from 'lucide-react';
import { postJson } from '../lib/client';
import { useSite } from './SiteContext';
import { StarRow, Stars } from './Stars';

const input = 'w-full h-11 px-3.5 bg-[#FFFFFF] border border-[#D8CCB6] text-sm text-[#143326] placeholder:text-[#6E7A73]';
const empty = { name: '', city: '', productId: '', rating: 0, text: '', orderNumber: '', phone: '' };

export function ReviewsSection() {
  const { t, lang, loc, products, reviews, ratings } = useSite();
  const [open, setOpen] = useState(false);
  const [f, setF] = useState(empty);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const set = (k: keyof typeof empty) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value });

  const all = Object.values(ratings);
  const count = all.reduce((s, r) => s + r.count, 0);
  const avg = count ? all.reduce((s, r) => s + r.avg * r.count, 0) / count : 0;

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!f.rating) return setMsg({ ok: false, text: t('Please choose your stars.', 'पहले तारे चुनें।') });
    setBusy(true);
    setMsg(null);
    try {
      await postJson('/api/reviews', f);
      setF(empty);
      setOpen(false);
      setMsg({ ok: true, text: t('Thank you! Your review will appear after we check it.', 'धन्यवाद! जाँच के बाद आपकी राय यहाँ दिखेगी।') });
    } catch (err) {
      setMsg({ ok: false, text: (err as Error).message });
    } finally {
      setBusy(false);
    }
  };

  return (
    <section id="reviews" className="py-20 lg:py-24 border-t border-[#E5DEC9] bg-[#FAF8F3]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5 pb-8 border-b border-[#E5DEC9]">
          <div>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#143326] leading-tight">{t('What Customers Say', 'ग्राहक क्या कहते हैं')}</h2>
            {count > 0 && <Stars stat={{ avg, count }} className="mt-3" />}
          </div>
          <button type="button" onClick={() => { setOpen(!open); setMsg(null); }} className="h-12 px-6 bg-[#143326] hover:bg-[#1B4332] text-[#FAF8F3] text-sm font-medium cursor-pointer" aria-expanded={open}>
            {open ? t('Close', 'बंद करें') : t('Write a Review', 'अपनी राय लिखें')}
          </button>
        </div>

        {msg && <p role="status" className={`mt-6 p-3.5 border text-sm ${msg.ok ? 'bg-[#F4EFE4] border-[#D8CCB6] text-[#143326]' : 'bg-[#FDF2F0] border-[#D9A79C] text-[#7A2315]'}`}>{msg.text}</p>}

        {open && (
          <form onSubmit={send} className="mt-6 p-5 sm:p-8 bg-[#FFFFFF] border border-[#E5DEC9] grid sm:grid-cols-2 gap-4 max-w-3xl">
            <div className="sm:col-span-2">
              <span className="block text-sm font-medium text-[#2C3A33] mb-1">{t('How was the ghee?', 'घी कैसा लगा?')}</span>
              <div className="flex">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button key={n} type="button" onClick={() => setF({ ...f, rating: n })} className="p-1.5 cursor-pointer" aria-label={t(`${n} stars`, `${n} तारे`)} aria-pressed={f.rating === n}>
                    <Star className={`w-8 h-8 ${n <= f.rating ? 'fill-[#B8862D] text-[#B8862D]' : 'text-[#B9AC92]'}`} />
                  </button>
                ))}
              </div>
            </div>
            <input className={input} required minLength={2} maxLength={60} value={f.name} onChange={set('name')} placeholder={t('Your name', 'आपका नाम')} aria-label={t('Your name', 'आपका नाम')} />
            <input className={input} maxLength={60} value={f.city} onChange={set('city')} placeholder={t('Village or city', 'गाँव या शहर')} aria-label={t('Village or city', 'गाँव या शहर')} />
            <select className={`${input} sm:col-span-2`} required value={f.productId} onChange={set('productId')} aria-label={t('Which jar?', 'कौन सा जार?')}>
              <option value="">{t('Which jar did you buy?', 'कौन सा जार लिया था?')}</option>
              {products.map((p) => <option key={p.id} value={p.id}>{loc(p).name}</option>)}
            </select>
            <textarea className={`${input} h-28 py-2.5 sm:col-span-2`} required minLength={5} maxLength={800} value={f.text} onChange={set('text')} placeholder={t('Write your review', 'अपनी राय लिखें')} aria-label={t('Write your review', 'अपनी राय लिखें')} />
            <p className="sm:col-span-2 text-sm text-[#55625B]">{t('Fill these two only if you want the Verified Buyer mark.', 'ये दो खाने तभी भरें, जब "पक्का ग्राहक" का निशान चाहिए।')}</p>
            <input className={input} value={f.orderNumber} onChange={set('orderNumber')} placeholder={t('Order number (MG-…)', 'Order नंबर (MG-…)')} aria-label={t('Order number', 'Order नंबर')} />
            <input className={input} type="tel" value={f.phone} onChange={set('phone')} placeholder={t('Mobile used for the order', 'Order वाला मोबाइल नंबर')} aria-label={t('Mobile', 'मोबाइल')} />
            <button disabled={busy} className="sm:col-span-2 h-12 bg-[#143326] text-[#FAF8F3] text-sm font-medium disabled:opacity-60 cursor-pointer">{busy ? t('Please wait…', 'रुकिए…') : t('Send Review', 'राय भेजें')}</button>
          </form>
        )}

        {reviews.length === 0 ? (
          <p className="py-10 text-base text-[#4A5A52]">{t('No reviews yet. Bought our ghee? Be the first to tell others.', 'अभी कोई राय नहीं आई है। हमारा घी लिया है? सबसे पहले आप बताइए।')}</p>
        ) : (
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {reviews.map((r) => {
              const p = products.find((x) => x.id === r.productId);
              return (
                <article key={r.id} className="p-6 bg-[#FFFFFF] border border-[#E5DEC9] flex flex-col gap-3">
                  <StarRow value={r.rating} />
                  <p className="text-[15px] leading-relaxed text-[#33423B] flex-1 whitespace-pre-line break-words">{r.text}</p>
                  <div className="pt-3 border-t border-[#EFEAE0] text-xs text-[#55625B]">
                    <p className="text-sm font-semibold text-[#143326]">{r.name}{r.city && `, ${r.city}`}</p>
                    {r.verified && <p className="mt-1 inline-flex items-center gap-1 font-medium text-[#14703C]"><BadgeCheck className="w-4 h-4" aria-hidden="true" />{t('Verified Buyer', 'पक्का ग्राहक')}</p>}
                    <p className="mt-1">{p && <>{loc(p).name} · </>}{new Date(r.createdAt).toLocaleDateString(lang === 'hi' ? 'hi-IN' : 'en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' })}</p>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
