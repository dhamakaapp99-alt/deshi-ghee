import Storefront from '@/components/Storefront';
import { SiteShell } from '@/components/SiteShell';

export const dynamic = 'force-dynamic';
export default function Home() {
  return <SiteShell><Storefront /></SiteShell>;
}
