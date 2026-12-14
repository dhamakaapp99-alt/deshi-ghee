'use client';
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { formatINR, type Product } from '@/data/products';
import { postJson } from '@/lib/client';
import { btn, btnLight, card, h1, input } from './ui';

const blank = (n: number): Product => ({
  id: '', sku: '', name: '', subtitle: '', category: 'single-jars', categoryLabel: '', productType: 'Buffalo Ghee', netVolume: '', packDescription: '',
  price: 0, inStock: true, primaryImage: '', galleryImages: [], shortDescription: '', fullDescription: '', ingredients: 'Clarified Butter (Buffalo Milk Fat)',
  packaging: '', storageInstructions: '', culinaryNotes: [], bestFor: '', hi: { ingredients: 'भैंस के दूध की चिकनाई से बना घी' }, sortOrder: n, active: true,
});

export function ProductManager({ list }: { list: Product[] }) {
  const router = useRouter();
  const [edit, setEdit] = useState<Product | null>(null);
  const [msg, setMsg] = useState('');
  if (edit) return <ProductForm start={edit} close={(saved) => { setEdit(null); if (saved) { setMsg('Save हो गया।'); router.refresh(); } }} />;

  const run = async (url: string, data: object, method: string, done: string) => {
    try { await postJson(url, data, method); setMsg(done); router.refresh(); }
    catch (e) { setMsg((e as Error).message); }
  };
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap justify-between gap-3"><h1 className={h1}>Products</h1><button className={btn} onClick={() => setEdit(blank(list.length))}>नया product</button></div>
      {msg && <p role="status" className="text-sm">{msg}</p>}
      {list.map((p) => (
        <article key={p.id} className={`${card} flex flex-wrap items-center gap-4`}>
          <img src={p.primaryImage} alt="" className="w-20 h-16 object-cover" />
          <div className="flex-1 min-w-48 text-sm"><b className="text-[#143326]">{p.hi?.name || p.name}</b><p className="tabular-nums">{formatINR(p.price)} · {p.inStock ? 'मिल रहा है' : 'ख़त्म'}{!p.active && ' · छिपा हुआ'}</p></div>
          <div className="flex flex-wrap gap-2">
            <button className={btnLight} onClick={() => run(`/api/admin/products/${p.id}`, { ...p, inStock: !p.inStock }, 'PUT', 'Save हो गया।')}>{p.inStock ? 'ख़त्म करें' : 'चालू करें'}</button>
            <button className={btn} onClick={() => setEdit(p)}>बदलें</button>
            <button className={`${btnLight} text-[#8C2D19]`} onClick={() => confirm(`"${p.name}" हमेशा के लिए हटाना है?`) && run(`/api/admin/products/${p.id}`, {}, 'DELETE', 'हटा दिया।')}>हटाएँ</button>
          </div>
        </article>
      ))}
    </div>
  );
}

function ProductForm({ start, close }: { start: Product; close: (saved: boolean) => void }) {
  const [p, setP] = useState(start);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const upd = (c: Partial<Product>) => setP((old) => ({ ...old, ...c }));
  const updHi = (c: object) => setP((old) => ({ ...old, hi: { ...old.hi, ...c } }));

  const upload = async (file: File | undefined, done: (url: string) => void) => {
    if (!file) return;
    setBusy(true);
    setMsg('फोटो जा रही है…');
    try {
      const d = new FormData();
      d.append('file', file);
      const res = await fetch('/api/admin/upload', { method: 'POST', body: d });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      done(json.url);
      setMsg('');
    } catch (e) { setMsg((e as Error).message || 'फोटो नहीं गई।'); }
    finally { setBusy(false); }
  };
  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMsg('');
    try { await postJson(p.id ? `/api/admin/products/${p.id}` : '/api/admin/products', p, p.id ? 'PUT' : 'POST'); close(true); }
    catch (err) { setMsg((err as Error).message); setBusy(false); }
  };
  type TextKey = 'name' | 'subtitle' | 'netVolume' | 'shortDescription' | 'fullDescription' | 'highlightNote' | 'ingredients' | 'packaging' | 'storageInstructions';
  // A function that returns markup, so typing does not lose focus.
  const pair = (k: TextKey, label: string, long = false) => {
    const Field = long ? 'textarea' : 'input';
    return (
      <div className="grid sm:grid-cols-2 gap-3">
        <label className="block text-sm">{label} (English)<Field className={`${input} mt-1`} value={p[k] ?? ''} onChange={(e: { target: { value: string } }) => upd({ [k]: e.target.value })} /></label>
        <label className="block text-sm">{label} (हिंदी)<Field className={`${input} mt-1`} value={p.hi?.[k] ?? ''} onChange={(e: { target: { value: string } }) => updHi({ [k]: e.target.value })} /></label>
      </div>
    );
  };
  const photo = (label: string, url: string | undefined, set: (u: string) => void, canClear = false) => (
    <div className="text-sm">
      <p>{label}</p>
      {url && <img src={url} alt="" className="mt-1 w-40 h-28 object-cover border border-[#E5DEC9]" />}
      <input type="file" aria-label={label} accept="image/jpeg,image/png,image/webp" disabled={busy} className="mt-2 block w-full" onChange={(e) => upload(e.target.files?.[0], set)} />
      {canClear && url && <button type="button" className="mt-1 underline cursor-pointer" onClick={() => set('')}>फोटो हटाएँ</button>}
    </div>
  );
  return (
    <form onSubmit={save} className="space-y-5 max-w-4xl">
      <h1 className={h1}>{p.id ? 'Product बदलें' : 'नया product'}</h1>
      <div className={`${card} space-y-4`}>
        {pair('name', 'नाम')}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <label className="text-sm">दाम ₹<input type="number" min={1} required className={`${input} mt-1`} value={p.price || ''} onChange={(e) => upd({ price: Number(e.target.value) })} /></label>
          <label className="text-sm">पुराना दाम ₹<input type="number" min={0} className={`${input} mt-1`} value={p.compareAtPrice || ''} onChange={(e) => upd({ compareAtPrice: Number(e.target.value) || undefined })} /></label>
          <label className="text-sm">किस्म<select className={`${input} mt-1`} value={p.category} onChange={(e) => upd({ category: e.target.value as Product['category'] })}><option value="single-jars">एक जार</option><option value="value-packs">बचत पैक</option></select></label>
          <label className="text-sm">क्रम<input type="number" className={`${input} mt-1`} value={p.sortOrder ?? 0} onChange={(e) => upd({ sortOrder: Number(e.target.value) })} /></label>
        </div>
        {pair('netVolume', 'Size')}
        {pair('highlightNote', 'छोटा label')}
        <label className="block text-sm">SKU<input className={`${input} mt-1`} value={p.sku} onChange={(e) => upd({ sku: e.target.value })} /></label>
        <div className="flex gap-6 text-sm">
          <label className="flex items-center gap-2"><input type="checkbox" checked={p.inStock} onChange={(e) => upd({ inStock: e.target.checked })} />मिल रहा है</label>
          <label className="flex items-center gap-2"><input type="checkbox" checked={p.active ?? true} onChange={(e) => upd({ active: e.target.checked })} />दुकान पर दिखाएँ</label>
        </div>
      </div>
      <div className={`${card} grid sm:grid-cols-2 gap-5`}>
        {photo('मुख्य फोटो', p.primaryImage, (u) => upd({ primaryImage: u, galleryImages: p.galleryImages.map((g) => (g === p.primaryImage ? u : g)) }))}
        {photo('दूसरी फोटो (सिर्फ़ पैक के लिए)', p.secondaryImage, (u) => upd({ secondaryImage: u || undefined }), true)}
        <div className="sm:col-span-2 text-sm">
          <p>और फोटो</p>
          <div className="flex flex-wrap gap-3 mt-1">{p.galleryImages.map((g, i) => <span key={`${g}${i}`}><img src={g} alt="" className="w-24 h-20 object-cover" /><button type="button" className="underline cursor-pointer" onClick={() => upd({ galleryImages: p.galleryImages.filter((_, x) => x !== i) })}>हटाएँ</button></span>)}</div>
          <input type="file" aria-label="और फोटो" accept="image/jpeg,image/png,image/webp" disabled={busy} className="mt-2 block" onChange={(e) => upload(e.target.files?.[0], (u) => setP((old) => ({ ...old, galleryImages: [...old.galleryImages, u] })))} />
        </div>
      </div>
      <div className={`${card} space-y-4`}>
        {pair('subtitle', 'छोटी लाइन')}
        {pair('shortDescription', 'थोड़े में', true)}
        {pair('fullDescription', 'पूरी जानकारी', true)}
        {pair('ingredients', 'किससे बना')}
        {pair('packaging', 'पैकिंग')}
        {pair('storageInstructions', 'कैसे रखें', true)}
        <div className="grid sm:grid-cols-2 gap-3">
          <label className="text-sm">किसमें डालें (English, हर लाइन में एक)<textarea rows={4} className={`${input} mt-1`} value={p.culinaryNotes.join('\n')} onChange={(e) => upd({ culinaryNotes: e.target.value.split('\n') })} /></label>
          <label className="text-sm">किसमें डालें (हिंदी, हर लाइन में एक)<textarea rows={4} className={`${input} mt-1`} value={(p.hi?.culinaryNotes ?? []).join('\n')} onChange={(e) => updHi({ culinaryNotes: e.target.value.split('\n') })} /></label>
        </div>
      </div>
      {msg && <p role="status" className="text-sm text-[#7A2315]">{msg}</p>}
      <div className="flex gap-3"><button disabled={busy} className={btn}>Save करें</button><button type="button" className={btnLight} onClick={() => close(false)}>वापस</button></div>
    </form>
  );
}
