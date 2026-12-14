import type { Product } from '@/data/products';

export type OrderStatus = 'payment_pending' | 'new' | 'confirmed' | 'packed' | 'shipped' | 'delivered' | 'cancelled';
export type PaymentMethod = 'cod' | 'upi' | 'online';
export type PaymentStatus = 'unpaid' | 'paid' | 'refunded';

export interface OrderItem { productId: string; name: string; nameHi?: string; netVolume: string; price: number; quantity: number; image: string }

/** What the customer gets to see about their own order. */
export interface ConfirmedOrder {
  orderNumber: string; placedAt: string; customerName: string; phone: string; address: string; city: string;
  pinCode: string; paymentMethod: PaymentMethod; paymentStatus: PaymentStatus; status: OrderStatus;
  items: OrderItem[]; subtotal: number; shippingFee: number; total: number;
}
export interface TrackedOrder {
  orderNumber: string; status: OrderStatus; paymentMethod: PaymentMethod; paymentStatus: PaymentStatus;
  items: OrderItem[]; total: number; createdAt: string; trackingInfo: string; history: { status: OrderStatus; at: string }[];
}
export interface AdminOrder extends ConfirmedOrder {
  createdAt: string; trackingInfo: string; adminNote: string; razorpayPaymentId: string; warning: string;
  history: { status: OrderStatus; at: string }[];
}
export interface Review {
  id: string; productId: string; name: string; city: string; rating: number; text: string; verified: boolean;
  status: 'pending' | 'approved' | 'rejected'; createdAt: string;
}
export interface RatingStat { avg: number; count: number }
export interface Settings {
  freeShippingThreshold: number; shippingFee: number; codEnabled: boolean;
  whatsapp: string; phone: string; email: string; fssai: string; businessAddress: string;
  policiesPublished: boolean; returnPolicy: string; shippingPolicy: string; privacyPolicy: string; terms: string;
}
/** Settings the public pages may see. */
export type PublicSettings = Settings & { onlinePayment: boolean };
export type { Product };
