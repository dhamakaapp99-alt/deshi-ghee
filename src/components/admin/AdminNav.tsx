'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, LogOut, MessageSquare, Package, Settings, ShoppingBag, Store } from 'lucide-react';
import { BrandEmblem } from '../BrandMark';
import { postJson } from '@/lib/client';

const LINKS = [
  ['/admin', 'शुरुआत', Home], ['/admin/orders', 'Orders', ShoppingBag], ['/admin/products', 'Products', Package],
  ['/admin/reviews', 'Reviews', MessageSquare], ['/admin/settings', 'Settings', Settings],
] as const;

export function AdminNav() {
  const path = usePathname();
  const item = 'flex items-center gap-2.5 px-4 py-3 text-sm font-medium whitespace-nowrap cursor-pointer';
  return (
    <aside className="lg:w-56 shrink-0 bg-[#143326] text-[#EFECE3] lg:min-h-screen">
      <p className="px-4 pt-5 pb-3 flex items-center gap-2.5 font-display text-xl font-semibold"><BrandEmblem className="w-7 h-7" /> Mewati Ghee</p>
      <nav className="flex lg:flex-col overflow-x-auto">
        {LINKS.map(([href, label, Icon]) => (
          <Link key={href} href={href} className={`${item} ${path === href ? 'bg-[#275843] text-white' : 'hover:bg-[#1B4332]'}`}><Icon className="w-4 h-4 text-[#DFB968]" />{label}</Link>
        ))}
        <a href="/" target="_blank" className={`${item} hover:bg-[#1B4332]`}><Store className="w-4 h-4 text-[#DFB968]" />दुकान देखें</a>
        <button onClick={async () => { await postJson('/api/admin/logout', {}); window.location.href = '/admin/login'; }} className={`${item} hover:bg-[#1B4332]`}><LogOut className="w-4 h-4 text-[#DFB968]" />Logout</button>
      </nav>
    </aside>
  );
}
