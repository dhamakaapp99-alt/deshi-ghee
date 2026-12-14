import { PlainPage } from '@/components/PlainPage';
import { SiteShell } from '@/components/SiteShell';
import { TrackOrder } from '@/components/TrackOrder';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Order कहाँ पहुँचा — Mewati Ghee' };
export default function Page() {
  return <SiteShell><PlainPage><TrackOrder /></PlainPage></SiteShell>;
}
