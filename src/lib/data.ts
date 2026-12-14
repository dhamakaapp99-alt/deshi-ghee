import 'server-only';
import { products, reviews, settingsCol, type OrderDoc } from './db';
import { FREE_SHIPPING_THRESHOLD, STANDARD_SHIPPING_FEE, type Product } from '@/data/products';
import type { AdminOrder, ConfirmedOrder, PublicSettings, RatingStat, Review, Settings, TrackedOrder } from './types';
import { razorpayReady } from './razorpay';

export const DEFAULT_SETTINGS: Settings = {
  freeShippingThreshold: FREE_SHIPPING_THRESHOLD, shippingFee: STANDARD_SHIPPING_FEE, codEnabled: true,
  whatsapp: '', phone: '', email: 'care@mewatighee.in', fssai: '',
  businessAddress: 'Mewat Region, Haryana & Rajasthan, India',
  policiesPublished: false, returnPolicy: '', shippingPolicy: '', privacyPolicy: '', terms: '',
};

export async function getSettings(): Promise<Settings> {
  const doc = await (await settingsCol()).findOne({ _id: 'main' }, { projection: { _id: 0 } });
  return { ...DEFAULT_SETTINGS, ...doc };
}
export async function getPublicSettings(): Promise<PublicSettings> {
  return { ...(await getSettings()), onlinePayment: razorpayReady() };
}
export async function getProducts(all = false): Promise<Product[]> {
  const list = await (await products()).find(all ? {} : { active: true }, { projection: { _id: 0 } }).sort({ sortOrder: 1 }).toArray();
  return list as unknown as Product[];
}
export function shippingFor(subtotal: number, s: Settings) {
  return subtotal >= s.freeShippingThreshold ? 0 : s.shippingFee;
}
export async function getApprovedReviews(): Promise<Review[]> {
  const list = await (await reviews()).find({ status: 'approved' }).sort({ createdAt: -1 }).limit(60).toArray();
  return list.map(toReview);
}
export async function getRatings(): Promise<Record<string, RatingStat>> {
  const rows = await (await reviews()).aggregate<{ _id: string; avg: number; count: number }>([
    { $match: { status: 'approved' } },
    { $group: { _id: '$productId', avg: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]).toArray();
  return Object.fromEntries(rows.map((r) => [r._id, { avg: r.avg, count: r.count }]));
}
export function toReview(r: { _id: { toString(): string }; createdAt: Date } & Omit<Review, 'id' | 'createdAt'>): Review {
  return { id: r._id.toString(), productId: r.productId, name: r.name, city: r.city, rating: r.rating, text: r.text,
    verified: r.verified, status: r.status, createdAt: r.createdAt.toISOString() };
}
export function toCustomerOrder(o: OrderDoc): ConfirmedOrder {
  return {
    orderNumber: o.orderNumber,
    placedAt: o.createdAt.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' }),
    customerName: o.customerName, phone: o.phone, address: o.address, city: o.city, pinCode: o.pinCode,
    paymentMethod: o.paymentMethod, paymentStatus: o.paymentStatus, status: o.status, items: o.items,
    subtotal: o.subtotal, shippingFee: o.shippingFee, total: o.total,
  };
}
const history = (o: OrderDoc) => o.history.map((h) => ({ status: h.status, at: h.at.toISOString() }));
export function toTracked(o: OrderDoc): TrackedOrder {
  return { orderNumber: o.orderNumber, status: o.status, paymentMethod: o.paymentMethod, paymentStatus: o.paymentStatus,
    items: o.items, total: o.total, createdAt: o.createdAt.toISOString(), trackingInfo: o.trackingInfo ?? '', history: history(o) };
}
export function toAdminOrder(o: OrderDoc): AdminOrder {
  return { ...toCustomerOrder(o), createdAt: o.createdAt.toISOString(), trackingInfo: o.trackingInfo ?? '',
    adminNote: o.adminNote ?? '', razorpayPaymentId: o.razorpayPaymentId ?? '', warning: o.warning ?? '', history: history(o) };
}
