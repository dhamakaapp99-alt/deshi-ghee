'use client';
import React from 'react';
import { useRouter } from 'next/navigation';
import { Footer } from './Footer';
import { Header } from './Header';
import { TopBar } from './TopBar';
import { WhatsAppButton } from './WhatsAppButton';

/** Same header and footer as the shop, for the smaller pages. */
export function PlainPage({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [count, setCount] = React.useState(0);
  React.useEffect(() => {
    try { setCount((JSON.parse(localStorage.getItem('mewati_ghee_bag_v1') || '[]') as { quantity: number }[]).reduce((s, i) => s + i.quantity, 0)); } catch { /* empty bag */ }
  }, []);
  const openBag = () => router.push('/?bag=1');
  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F3] text-[#17261F]">
      <TopBar />
      <Header cartCount={count} onOpenCart={openBag} />
      <main className="flex-1 w-full max-w-[760px] mx-auto px-4 sm:px-6 py-12 lg:py-16">{children}</main>
      <Footer onOpenCart={openBag} />
      <WhatsAppButton />
    </div>
  );
}
