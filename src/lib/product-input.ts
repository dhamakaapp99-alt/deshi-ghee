import 'server-only';
import { str } from './http';
import type { ProductDoc } from './db';
import type { ProductHindi } from '@/data/products';

const lines = (v: unknown, n = 12) => (Array.isArray(v) ? v.map((x) => str(x, 300)).filter(Boolean).slice(0, n) : []);
const image = (v: unknown) => { const s = str(v, 300); return /^\/(images|api\/images)\/[\w.-]+$/.test(s) ? s : ''; };

/** Reads a product sent by the admin form. Returns a message instead when something is wrong. */
export function readProduct(b: Record<string, unknown>): Omit<ProductDoc, 'id'> | string {
  const name = str(b.name), price = Number(b.price), compare = Number(b.compareAtPrice) || 0;
  const primaryImage = image(b.primaryImage), gallery = lines(b.galleryImages).map(image).filter(Boolean);
  if (name.length < 2) return 'नाम लिखें।';
  if (!Number.isInteger(price) || price < 1 || price > 1_000_000) return 'दाम पूरा नंबर होना चाहिए।';
  if (compare && (!Number.isInteger(compare) || compare <= price)) return 'पुराना दाम नए दाम से ज़्यादा होना चाहिए।';
  if (!primaryImage) return 'फोटो डालें।';
  if (!str(b.netVolume)) return 'Size लिखें।';
  const category = b.category === 'value-packs' ? 'value-packs' as const : 'single-jars' as const;
  const secondaryImage = image(b.secondaryImage);
  const h = (b.hi && typeof b.hi === 'object' ? b.hi : {}) as Record<string, unknown>;
  const hi: ProductHindi = { culinaryNotes: lines(h.culinaryNotes) };
  for (const k of ['name', 'subtitle', 'shortDescription', 'fullDescription', 'categoryLabel', 'netVolume', 'highlightNote', 'ingredients', 'packaging', 'storageInstructions'] as const) hi[k] = str(h[k], 2000);
  return {
    name, price, category, primaryImage, hi, secondaryImage: secondaryImage || undefined, compareAtPrice: compare || undefined,
    sku: str(b.sku, 40), subtitle: str(b.subtitle), categoryLabel: category === 'value-packs' ? 'Value Pack' : 'Single Glass Jar',
    productType: 'Buffalo Ghee', netVolume: str(b.netVolume, 60), packDescription: str(b.packDescription),
    inStock: b.inStock === true, active: b.active === true, highlightNote: str(b.highlightNote, 40) || undefined,
    isPackDiptych: Boolean(secondaryImage), galleryImages: gallery.length ? gallery : [primaryImage],
    shortDescription: str(b.shortDescription, 500), fullDescription: str(b.fullDescription, 2000), ingredients: str(b.ingredients),
    packaging: str(b.packaging), storageInstructions: str(b.storageInstructions, 500), culinaryNotes: lines(b.culinaryNotes),
    bestFor: str(b.bestFor), sortOrder: Number.isFinite(Number(b.sortOrder)) ? Number(b.sortOrder) : 0,
  };
}
