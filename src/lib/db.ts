import 'server-only';
import { MongoClient, ObjectId, Binary, type Db } from 'mongodb';
import { PRODUCTS, type Product } from '@/data/products';
import type { OrderItem, OrderStatus, PaymentMethod, PaymentStatus, Settings } from './types';

export interface OrderDoc {
  orderNumber: string; clientKey: string; customerName: string; phone: string; address: string; city: string;
  pinCode: string; paymentMethod: PaymentMethod; paymentStatus: PaymentStatus; status: OrderStatus; items: OrderItem[];
  subtotal: number; shippingFee: number; total: number; createdAt: Date; updatedAt: Date;
  trackingInfo?: string; adminNote?: string; warning?: string; razorpayOrderId?: string; razorpayPaymentId?: string;
  history: { status: OrderStatus; at: Date }[];
}
export interface ReviewDoc {
  productId: string; name: string; city: string; rating: number; text: string; verified: boolean;
  status: 'pending' | 'approved' | 'rejected'; orderNumber?: string; createdAt: Date;
}
export interface ImageDoc { data: Binary; type: string; createdAt: Date }
export type ProductDoc = Product & { sortOrder: number; active: boolean };
interface RateDoc { _id: string; count: number; expiresAt: Date }
interface SettingsDoc extends Partial<Settings> { _id: string }

const globalStore = globalThis as unknown as { _mgDb?: Promise<Db> };

async function connect(): Promise<Db> {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error('MONGODB_URI is not set');
  const client = await new MongoClient(uri, { serverSelectionTimeoutMS: 10000, maxPoolSize: 10 }).connect();
  const db = client.db(process.env.MONGODB_DB || 'mewati_ghee');
  await Promise.all([
    db.collection('orders').createIndex({ orderNumber: 1 }, { unique: true }),
    db.collection('orders').createIndex({ clientKey: 1 }, { unique: true }),
    db.collection('orders').createIndex({ razorpayOrderId: 1 }, { sparse: true }),
    db.collection('orders').createIndex({ createdAt: -1 }),
    db.collection('products').createIndex({ id: 1 }, { unique: true }),
    db.collection('reviews').createIndex({ status: 1, createdAt: -1 }),
    db.collection('reviews').createIndex({ orderNumber: 1, productId: 1 }, { unique: true, partialFilterExpression: { orderNumber: { $exists: true } } }),
    db.collection('rates').createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
  ]);
  // Fill the catalogue on the very first run only, so products deleted in the admin stay deleted.
  const meta = db.collection<{ _id: string; at: Date }>('meta');
  if (!(await meta.findOne({ _id: 'seeded' }))) {
    await Promise.all(PRODUCTS.map((p, i) =>
      db.collection('products').updateOne({ id: p.id }, { $setOnInsert: { ...p, sortOrder: i, active: true } }, { upsert: true })));
    await meta.updateOne({ _id: 'seeded' }, { $set: { at: new Date() } }, { upsert: true });
  }
  return db;
}

export function getDb(): Promise<Db> {
  if (!globalStore._mgDb) {
    globalStore._mgDb = connect().catch((e) => { globalStore._mgDb = undefined; throw e; });
  }
  return globalStore._mgDb;
}

export const orders = async () => (await getDb()).collection<OrderDoc>('orders');
export const products = async () => (await getDb()).collection<ProductDoc>('products');
export const reviews = async () => (await getDb()).collection<ReviewDoc>('reviews');
export const images = async () => (await getDb()).collection<ImageDoc>('images');
export const settingsCol = async () => (await getDb()).collection<SettingsDoc>('settings');

/** Counts one hit. Returns false once the caller is over the limit for this time window. */
export async function allowHit(key: string, limit: number, windowSec: number): Promise<boolean> {
  const bucket = Math.floor(Date.now() / (windowSec * 1000));
  const col = (await getDb()).collection<RateDoc>('rates');
  const doc = await col.findOneAndUpdate(
    { _id: `${key}:${bucket}` },
    { $inc: { count: 1 }, $setOnInsert: { expiresAt: new Date((bucket + 1) * windowSec * 1000) } },
    { upsert: true, returnDocument: 'after' },
  );
  return (doc?.count ?? 1) <= limit;
}
export { ObjectId, Binary };
