import { notFound } from 'next/navigation';
import { PlainPage } from '@/components/PlainPage';
import { PolicyText } from '@/components/PolicyText';
import { SiteShell } from '@/components/SiteShell';
import { getSettings } from '@/lib/data';

const PAGES = {
  returns: { key: 'returnPolicy', en: 'Returns & Refunds', hi: 'वापसी और refund' },
  shipping: { key: 'shippingPolicy', en: 'Shipping', hi: 'डिलीवरी की जानकारी' },
  privacy: { key: 'privacyPolicy', en: 'Privacy', hi: 'प्राइवेसी' },
  terms: { key: 'terms', en: 'Terms', hi: 'नियम' },
} as const;

export const dynamic = 'force-dynamic';
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = Object.hasOwn(PAGES, slug) ? PAGES[slug as keyof typeof PAGES] : null;
  const settings = await getSettings();
  if (!page || !settings.policiesPublished || !settings[page.key]) notFound();
  return <SiteShell><PlainPage><PolicyText en={page.en} hi={page.hi} text={settings[page.key]} /></PlainPage></SiteShell>;
}
