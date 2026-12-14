import { formatINR } from '../data/products';
import type { ConfirmedOrder } from './types';

/** WhatsApp link to the shop with the whole order already typed in. Empty when no number is set. */
export function orderWhatsAppUrl(number: string, o: ConfirmedOrder, t: (en: string, hi: string) => string) {
  if (!number) return '';
  const pay = o.paymentMethod === 'cod' ? t('Cash on delivery', 'घर पर cash') : o.paymentMethod === 'upi' ? t('UPI on delivery', 'घर पर UPI') : t('Online', 'Online');
  const text = [
    t('Hello, I have placed this order:', 'नमस्ते, मैंने यह order किया है:'),
    `*${t('Order', 'Order नंबर')}: ${o.orderNumber}*`,
    '',
    ...o.items.map((i) => `• ${t(i.name, i.nameHi || i.name)} × ${i.quantity} = ${formatINR(i.price * i.quantity)}`),
    `${t('Delivery', 'डिलीवरी')}: ${o.shippingFee === 0 ? t('Free', 'फ़्री') : formatINR(o.shippingFee)}`,
    `*${t('Total', 'कुल')}: ${formatINR(o.total)}*`,
    `${t('Payment', 'पैसे')}: ${pay}`,
    '',
    `${t('Name', 'नाम')}: ${o.customerName}`,
    `${t('Mobile', 'मोबाइल')}: ${o.phone}`,
    `${t('Address', 'पता')}: ${o.address}, ${o.city} - ${o.pinCode}`,
  ].join('\n');
  return `https://wa.me/91${number}?text=${encodeURIComponent(text)}`;
}
