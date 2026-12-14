import { ReviewManager } from '@/components/admin/ReviewManager';
import { getProducts, toReview } from '@/lib/data';
import { reviews } from '@/lib/db';
export default async function Page() {
  const [list, products] = await Promise.all([(await reviews()).find().sort({ createdAt: -1 }).limit(300).toArray(), getProducts(true)]);
  return <ReviewManager list={list.map(toReview)} names={Object.fromEntries(products.map((p) => [p.id, p.hi?.name || p.name]))} />;
}
