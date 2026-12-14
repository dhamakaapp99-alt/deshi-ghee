import { cookies } from 'next/headers';
import { getApprovedReviews, getProducts, getPublicSettings, getRatings } from '@/lib/data';
import { SiteProvider } from './SiteContext';

/** Loads everything the public pages need from the database. */
export async function SiteShell({ children }: { children: React.ReactNode }) {
  const [settings, products, reviews, ratings, jar] = await Promise.all([getPublicSettings(), getProducts(), getApprovedReviews(), getRatings(), cookies()]);
  return (
    <SiteProvider initialLang={jar.get('mg_lang')?.value === 'en' ? 'en' : 'hi'} data={{ settings, products, reviews, ratings }}>
      {children}
    </SiteProvider>
  );
}
