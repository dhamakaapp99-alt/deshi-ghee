'use client';
import React, { useState } from 'react';
import { BrandEmblem } from '../BrandMark';
import { postJson } from '@/lib/client';
import { btn, input } from './ui';

export function LoginForm() {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const send = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    setBusy(true);
    setError('');
    try { await postJson('/api/admin/login', { username: d.get('username'), password: d.get('password') }); window.location.href = '/admin'; }
    catch (err) { setError((err as Error).message); setBusy(false); }
  };
  return (
    <main className="min-h-screen flex items-center justify-center p-4">
      <form method="post" onSubmit={send} className="w-full max-w-sm bg-white border border-[#E5DEC9] p-8 space-y-4">
        <BrandEmblem className="w-11 h-11 text-[#143326]" />
        <h1 className="font-display text-3xl font-semibold text-[#143326]">Admin Login</h1>
        <label className="block text-sm">Username<input name="username" required autoComplete="username" className={`${input} mt-1`} /></label>
        <label className="block text-sm">Password<input name="password" type="password" required autoComplete="current-password" className={`${input} mt-1`} /></label>
        {error && <p role="alert" className="text-sm text-[#7A2315]">{error}</p>}
        <button disabled={busy} className={`${btn} w-full`}>{busy ? 'रुकिए…' : 'Login करें'}</button>
      </form>
    </main>
  );
}
