import { ProductManager } from '@/components/admin/ProductManager';
import { getProducts } from '@/lib/data';
export default async function Page() { return <ProductManager list={await getProducts(true)} />; }
