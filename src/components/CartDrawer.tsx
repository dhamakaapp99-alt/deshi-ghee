'use client';
import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, CheckCircle2, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { Product, formatINR } from '../data/products';
import type { ConfirmedOrder, PaymentMethod } from '../lib/types';
import { newKey, openRazorpay, postJson } from '../lib/client';
import { orderWhatsAppUrl } from '../lib/whatsapp';
import { useSite } from './SiteContext';
import { ResilientImage } from './ResilientImage';

export interface CartItem {
  product: Product;
  quantity: number;
}

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  lastOrder: ConfirmedOrder | null;
  onClose: () => void;
  onUpdateQuantity: (productId: string, quantity: number) => void;
  onRemoveItem: (productId: string) => void;
  onOrderConfirmed: (order: ConfirmedOrder) => void;
}

type DrawerStep = 'bag' | 'checkout' | 'confirmed';

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  items,
  lastOrder,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onOrderConfirmed,
}) => {
  const { t, loc, settings } = useSite();
  const [sending, setSending] = useState(false);
  const [paymentPending, setPaymentPending] = useState<string | null>(null);
  const attempt = useRef<{ body: string; key: string } | null>(null);
  const [step, setStep] = useState<DrawerStep>('bag');
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [pinCode, setPinCode] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(settings.codEnabled ? 'cod' : 'online');
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<ConfirmedOrder | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    if (isOpen && step === 'confirmed' && items.length > 0) {
      setStep('bag');
    }
  }, [isOpen, items.length, step]);

  if (!isOpen) return null;

  const subtotal = items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );
  const qualifiesFreeShipping = subtotal >= settings.freeShippingThreshold || subtotal === 0;
  const shippingFee = subtotal === 0 ? 0 : qualifiesFreeShipping ? 0 : settings.shippingFee;
  const total = subtotal + shippingFee;
  const remainingForFreeShipping = Math.max(0, settings.freeShippingThreshold - subtotal);

  const finish = (order: ConfirmedOrder) => {
    attempt.current = null;
    setPaymentPending(null);
    setConfirmedOrder(order);
    onOrderConfirmed(order);
    setStep('confirmed');
  };

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (sending) return;
    const cleanedPhone = phone.replace(/\D/g, '').replace(/^(91|0)(?=\d{10}$)/, '');
    const cleanedPin = pinCode.replace(/\D/g, '');

    if (customerName.trim().length < 2) {
      setFormError(t('Please enter your full name for delivery.', 'अपना पूरा नाम लिखें।'));
      return;
    }
    if (!/^[6-9]\d{9}$/.test(cleanedPhone)) {
      setFormError(t('Please enter a valid 10-digit mobile number.', '10 अंकों का सही मोबाइल नंबर लिखें।'));
      return;
    }
    if (address.trim().length < 8) {
      setFormError(t('Please enter your complete house number and street address.', 'मकान नंबर और गली के साथ पूरा पता लिखें।'));
      return;
    }
    if (city.trim().length < 2) {
      setFormError(t('Please enter your city or town.', 'अपने गाँव या शहर का नाम लिखें।'));
      return;
    }
    if (!/^[1-9]\d{5}$/.test(cleanedPin)) {
      setFormError(t('Please enter a valid 6-digit Indian PIN code.', '6 अंकों का सही पिन कोड लिखें।'));
      return;
    }

    setFormError(null);
    setSending(true);
    const details = {
      customerName: customerName.trim(), phone: cleanedPhone, address: address.trim(), city: city.trim(), pinCode: cleanedPin,
      paymentMethod, items: items.map((i) => ({ productId: i.product.id, quantity: i.quantity })), expectedTotal: total,
    };
    // Pressing the button again with the same details must not create a second order.
    const body = JSON.stringify(details);
    if (attempt.current?.body !== body) attempt.current = { body, key: newKey() };
    try {
      const data = await postJson<{ order: ConfirmedOrder; razorpay?: { key: string; orderId: string; amount: number } }>(
        '/api/orders', { ...details, clientKey: attempt.current.key });
      if (!data.razorpay) {
        finish(data.order);
        // Same tab on purpose: a new tab opened after waiting gets blocked by phones.
        const url = orderWhatsAppUrl(settings.whatsapp, data.order, t);
        if (url) window.location.href = url;
        return;
      }
      const paid = await openRazorpay(data.razorpay, data.order);
      if (!paid) {
        setFormError(t('Payment was not completed. You can try again or choose another way to pay.', 'Payment पूरा नहीं हुआ। दोबारा कोशिश करें या दूसरा तरीका चुनें।'));
        return;
      }
      try {
        const done = await postJson<{ order: ConfirmedOrder }>('/api/orders/verify', paid);
        finish(done.order);
      } catch {
        // Money may already be taken, so never invite a second payment here.
        setPaymentPending(data.order.orderNumber);
      }
    } catch (err) {
      setFormError(err instanceof Error && err.message ? err.message : t('Network problem. Please try again.', 'Internet की दिक्कत है। दोबारा कोशिश करें।'));
    } finally {
      setSending(false);
    }
  };

  const activeReceipt = confirmedOrder || lastOrder;
  const receiptUrl = activeReceipt ? orderWhatsAppUrl(settings.whatsapp, activeReceipt, t) : '';

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#0C2017]/60 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag and Checkout"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[460px] h-full bg-[#FAF8F3] border-l border-[#D8CCB6] flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="px-6 py-4 border-b border-[#E5DEC9] flex items-center justify-between gap-4 bg-[#FAF8F3]">
          <div className="flex items-center gap-2.5">
            {step === 'checkout' && (
              <button
                type="button"
                onClick={() => {
                  setFormError(null);
                  setStep('bag');
                }}
                className="w-9 h-9 inline-flex items-center justify-center text-[#143326] hover:bg-[#F4EFE4] rounded-sm transition-colors cursor-pointer"
                aria-label="Back to shopping bag"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <h2 className="font-display text-2xl font-semibold text-[#143326]">
              {step === 'bag' && t('Shopping Bag', 'आपका थैला')}
              {step === 'checkout' && t('Delivery & Payment', 'पता और payment')}
              {step === 'confirmed' && t('Order Confirmed', 'Order हो गया')}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-10 h-10 inline-flex items-center justify-center text-[#143326] hover:bg-[#F4EFE4] rounded-sm transition-colors cursor-pointer"
            aria-label="Close shopping bag"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* STEP 1: BAG REVIEW */}
        {step === 'bag' && (
          <>
            {items.length > 0 && (
              <div className="px-6 py-3 bg-[#F4EFE4] border-b border-[#E5DEC9] text-xs text-[#2C3A33]">
                {qualifiesFreeShipping ? (
                  <p className="font-medium text-[#143326]">
                    {t("Your order qualifies for complimentary cushioned glass shipping.", "आपके order पर डिलीवरी फ़्री है।")}
                  </p>
                ) : (
                  <p>
                    {t('Add', 'बस')}{' '}
                    <span className="font-semibold text-[#143326] tabular-nums">
                      {formatINR(remainingForFreeShipping)}
                    </span>{' '}
                    {t(`more for free delivery (flat ${formatINR(settings.shippingFee)} below ${formatINR(settings.freeShippingThreshold)}).`, `का सामान और लें, डिलीवरी फ़्री हो जाएगी (अभी ${formatINR(settings.shippingFee)})।`)}
                  </p>
                )}
              </div>
            )}

            <div className="flex-1 overflow-y-auto px-6 py-5">
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <ShoppingBag className="w-10 h-10 text-[#9CA7A0] mb-4" aria-hidden="true" />
                  <h3 className="font-display text-2xl font-semibold text-[#143326]">
                    {t("Your bag is empty", "आपका थैला ख़ाली है")}
                  </h3>
                  <p className="text-sm text-[#55625B] mt-2 max-w-[28ch]">
                    {t("Explore our transparent glass jars of pure Mewati Buffalo Ghee to begin your order.", "घी का जार चुनिए और थैले में डालिए।")}
                  </p>
                  <button
                    type="button"
                    onClick={onClose}
                    className="mt-6 px-5 py-2.5 bg-[#143326] text-[#FAF8F3] text-sm font-medium hover:bg-[#1B4332] transition-colors cursor-pointer"
                  >
                    {t("Browse Jars", "जार देखें")}
                  </button>

                  {lastOrder && (
                    <button
                      type="button"
                      onClick={() => {
                        setConfirmedOrder(lastOrder);
                        setStep('confirmed');
                      }}
                      className="mt-4 text-xs font-medium text-[#1B4332] underline underline-offset-4 hover:text-[#143326] cursor-pointer"
                    >
                      {t('View recent receipt', 'पिछली रसीद देखें')} ({lastOrder.orderNumber})
                    </button>
                  )}
                </div>
              ) : (
                <ul className="divide-y divide-[#E5DEC9]">
                  {items.map(({ product: raw, quantity }) => [loc(raw), quantity] as const).map(([product, quantity]) => (
                    <li key={product.id} className="py-4 first:pt-0 flex gap-4">
                      <div className="w-20 h-20 shrink-0 bg-[#EFEAE0] border border-[#E5DEC9] overflow-hidden">
                        <ResilientImage
                          src={product.primaryImage}
                          alt={product.name}
                          className="w-full h-full object-cover"
                        />
                      </div>

                      <div className="flex-1 min-w-0 flex flex-col justify-between">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h3 className="text-sm font-semibold text-[#143326] leading-snug">
                              {product.name}
                            </h3>
                            <p className="text-xs text-[#55625B] mt-0.5">
                              {t('Buffalo Ghee', 'भैंस का घी')} · {product.netVolume}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => onRemoveItem(product.id)}
                            className="p-1.5 text-[#6E7A73] hover:text-[#8C2D19] transition-colors cursor-pointer"
                            aria-label={`Remove ${product.name} from bag`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        <div className="mt-3 flex items-center justify-between gap-3">
                          <div className="inline-flex items-center border border-[#D8CCB6] bg-[#FFFFFF]">
                            <button
                              type="button"
                              onClick={() => onUpdateQuantity(product.id, quantity - 1)}
                              className="w-8 h-8 inline-flex items-center justify-center text-[#143326] hover:bg-[#F4EFE4] cursor-pointer"
                              aria-label={`Decrease quantity of ${product.name}`}
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="w-8 text-center text-xs font-semibold text-[#143326] tabular-nums">
                              {quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => onUpdateQuantity(product.id, quantity + 1)}
                              className="w-8 h-8 inline-flex items-center justify-center text-[#143326] hover:bg-[#F4EFE4] cursor-pointer"
                              aria-label={`Increase quantity of ${product.name}`}
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <span className="text-sm font-semibold text-[#143326] tabular-nums">
                            {formatINR(product.price * quantity)}
                          </span>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {items.length > 0 && (
              <div className="p-6 border-t border-[#E5DEC9] bg-[#FFFFFF] space-y-4">
                <dl className="space-y-2 text-sm">
                  <div className="flex justify-between text-[#4A5A52]">
                    <dt>{t("Subtotal", "सामान का दाम")}</dt>
                    <dd className="tabular-nums font-medium text-[#143326]">
                      {formatINR(subtotal)}
                    </dd>
                  </div>
                  <div className="flex justify-between text-[#4A5A52]">
                    <dt>{t("Cushioned Glass Shipping", "डिलीवरी")}</dt>
                    <dd className="tabular-nums font-medium text-[#143326]">
                      {shippingFee === 0 ? t('Free', 'फ़्री') : formatINR(shippingFee)}
                    </dd>
                  </div>
                  <div className="pt-2.5 border-t border-[#E5DEC9] flex justify-between text-base font-semibold text-[#143326]">
                    <dt>{t("Total Payable", "कुल देना है")}</dt>
                    <dd className="tabular-nums">{formatINR(total)}</dd>
                  </div>
                </dl>

                <button
                  type="button"
                  onClick={() => setStep('checkout')}
                  className="w-full h-12 bg-[#143326] hover:bg-[#1B4332] text-[#FAF8F3] text-sm font-medium transition-colors cursor-pointer"
                >
                  {t("Proceed to Delivery Details", "पता भरें और आगे बढ़ें")}
                </button>
              </div>
            )}
          </>
        )}

        {/* STEP 2: DELIVERY & PAYMENT DETAILS */}
        {step === 'checkout' && (
          <form onSubmit={handleCheckoutSubmit} className="flex-1 flex flex-col overflow-hidden">
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
              <div className="bg-[#F4EFE4] border border-[#E5DEC9] p-4 flex items-center justify-between text-sm">
                <span className="text-[#3C4B43]">
                  {t('Order Total', 'कुल रकम')} ({items.reduce((acc, i) => acc + i.quantity, 0)} {t(items.reduce((acc, i) => acc + i.quantity, 0) === 1 ? 'jar' : 'jars', 'जार')})
                </span>
                <span className="font-semibold text-[#143326] tabular-nums">
                  {formatINR(total)}
                </span>
              </div>

              {paymentPending && (
                <div role="alert" className="p-3.5 bg-[#F4EFE4] border border-[#B8862D] text-sm font-medium text-[#143326]">
                  {t('We are checking your payment. Please do not pay again. Your order number is', 'आपका payment जाँचा जा रहा है। दोबारा पैसे न दें। आपका order नंबर:')}{' '}
                  <b>{paymentPending}</b>. <a href="/track" className="underline">{t('Check order', 'Order देखें')}</a>
                </div>
              )}

              {formError && (
                <div
                  role="alert"
                  className="p-3.5 bg-[#FDF2F0] border border-[#D9A79C] text-xs font-medium text-[#7A2315]"
                >
                  {formError}
                </div>
              )}

              <div className="space-y-4">
                <div>
                  <label
                    htmlFor="checkout-name"
                    className="block text-xs font-medium text-[#2C3A33] mb-1.5"
                  >
                    {t("Full Name", "पूरा नाम")}
                  </label>
                  <input
                    id="checkout-name"
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder={t('e.g., Rajesh Sharma', 'जैसे: राजेश शर्मा')} autoComplete="name"
                    className="w-full h-11 px-3.5 bg-[#FFFFFF] border border-[#D8CCB6] text-sm text-[#143326] placeholder:text-[#8E9993]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="checkout-phone"
                    className="block text-xs font-medium text-[#2C3A33] mb-1.5"
                  >
                    {t("Mobile Number (for delivery confirmation)", "मोबाइल नंबर")}
                  </label>
                  <input
                    id="checkout-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder={t('10-digit mobile number', '10 अंकों का नंबर')} autoComplete="tel"
                    className="w-full h-11 px-3.5 bg-[#FFFFFF] border border-[#D8CCB6] text-sm text-[#143326] placeholder:text-[#8E9993] tabular-nums"
                  />
                </div>

                <div>
                  <label
                    htmlFor="checkout-address"
                    className="block text-xs font-medium text-[#2C3A33] mb-1.5"
                  >
                    {t("Delivery Address", "घर का पता")}
                  </label>
                  <textarea
                    id="checkout-address"
                    rows={2}
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder={t('House / Flat No., Street, Locality', 'मकान नंबर, गली, मोहल्ला')} autoComplete="street-address"
                    className="w-full px-3.5 py-2.5 bg-[#FFFFFF] border border-[#D8CCB6] text-sm text-[#143326] placeholder:text-[#8E9993]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="checkout-city"
                      className="block text-xs font-medium text-[#2C3A33] mb-1.5"
                    >
                      {t("City / Town", "गाँव / शहर")}
                    </label>
                    <input
                      id="checkout-city"
                      type="text"
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder={t('e.g., Gurugram', 'जैसे: नूँह')} autoComplete="address-level2"
                      className="w-full h-11 px-3.5 bg-[#FFFFFF] border border-[#D8CCB6] text-sm text-[#143326] placeholder:text-[#8E9993]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="checkout-pin"
                      className="block text-xs font-medium text-[#2C3A33] mb-1.5"
                    >
                      {t("PIN Code", "पिन कोड")}
                    </label>
                    <input
                      id="checkout-pin"
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      required
                      value={pinCode}
                      onChange={(e) => setPinCode(e.target.value)}
                      placeholder={t('6-digit PIN', '6 अंक')} autoComplete="postal-code"
                      className="w-full h-11 px-3.5 bg-[#FFFFFF] border border-[#D8CCB6] text-sm text-[#143326] placeholder:text-[#8E9993] tabular-nums"
                    />
                  </div>
                </div>

                <fieldset className="pt-1">
                  <legend className="text-xs font-medium text-[#2C3A33] mb-2">
                    {t("Payment Method", "पैसे कैसे देंगे")}
                  </legend>
                  {!settings.codEnabled && !settings.onlinePayment && (
                    <p className="text-xs text-[#7A2315]">{t('Orders are closed right now.', 'अभी order बंद हैं।')}</p>
                  )}
                  {settings.onlinePayment && (
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('online')}
                      className={`w-full mb-2.5 p-3 text-left border transition-colors cursor-pointer ${
                        paymentMethod === 'online'
                          ? 'bg-[#143326] text-[#FAF8F3] border-[#143326]'
                          : 'bg-[#FFFFFF] text-[#143326] border-[#D8CCB6] hover:border-[#143326]'
                      }`}
                    >
                      <span className="block text-xs font-semibold">{t('Pay Online Now', 'अभी online दें')}</span>
                      <span className={`block text-[11px] mt-0.5 ${paymentMethod === 'online' ? 'text-[#EBD8AC]' : 'text-[#55625B]'}`}>
                        {t('UPI, card or netbanking (Razorpay)', 'UPI, card या netbanking (Razorpay)')}
                      </span>
                    </button>
                  )}
                  {settings.codEnabled && <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('cod')}
                      className={`p-3 text-left border transition-colors cursor-pointer ${
                        paymentMethod === 'cod'
                          ? 'bg-[#143326] text-[#FAF8F3] border-[#143326]'
                          : 'bg-[#FFFFFF] text-[#143326] border-[#D8CCB6] hover:border-[#143326]'
                      }`}
                    >
                      <span className="block text-xs font-semibold">{t("Cash on Delivery", "घर पर cash")}</span>
                      <span
                        className={`block text-[11px] mt-0.5 ${
                          paymentMethod === 'cod' ? 'text-[#EBD8AC]' : 'text-[#55625B]'
                        }`}
                      >
                        {t("Pay cash at doorstep", "सामान मिलने पर दें")}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setPaymentMethod('upi')}
                      className={`p-3 text-left border transition-colors cursor-pointer ${
                        paymentMethod === 'upi'
                          ? 'bg-[#143326] text-[#FAF8F3] border-[#143326]'
                          : 'bg-[#FFFFFF] text-[#143326] border-[#D8CCB6] hover:border-[#143326]'
                      }`}
                    >
                      <span className="block text-xs font-semibold">{t("UPI on Delivery", "घर पर UPI")}</span>
                      <span
                        className={`block text-[11px] mt-0.5 ${
                          paymentMethod === 'upi' ? 'text-[#EBD8AC]' : 'text-[#55625B]'
                        }`}
                      >
                        {t("Scan QR on arrival", "सामान मिलने पर QR scan करें")}
                      </span>
                    </button>
                  </div>}
                </fieldset>
              </div>
            </div>

            <div className="p-6 border-t border-[#E5DEC9] bg-[#FFFFFF]">
              <button
                type="submit"
                disabled={sending || Boolean(paymentPending)}
                className="disabled:opacity-60 w-full h-12 bg-[#143326] hover:bg-[#1B4332] text-[#FAF8F3] text-sm font-medium transition-colors cursor-pointer"
              >
                {sending ? t('Please wait…', 'रुकिए…') : <>{paymentMethod === 'online' ? t('Pay', 'Payment करें') : settings.whatsapp ? t('Order on WhatsApp', 'WhatsApp पर order भेजें') : t('Confirm Order', 'Order पक्का करें')} — {formatINR(total)}</>}
              </button>
            </div>
          </form>
        )}

        {/* STEP 3: ORDER CONFIRMED RECEIPT */}
        {step === 'confirmed' && activeReceipt && (
          <div className="flex-1 flex flex-col overflow-hidden">
            <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
              <div className="p-5 bg-[#F4EFE4] border border-[#D8CCB6] space-y-2">
                <div className="flex items-center gap-2 text-[#143326]">
                  <CheckCircle2 className="w-5 h-5 text-[#1B4332]" aria-hidden="true" />
                  <span className="text-sm font-semibold tabular-nums">
                    {t(`Order #${activeReceipt.orderNumber} Confirmed`, `Order #${activeReceipt.orderNumber} हो गया`)}
                  </span>
                </div>
                <p className="text-xs text-[#46574F] leading-relaxed">
                  {t(`Thank you, ${activeReceipt.customerName}. Your glass jars of Mewati Buffalo Ghee will be packed in cushioned transit sleeves and dispatched shortly.`, `धन्यवाद, ${activeReceipt.customerName} जी। आपके जार गद्देदार पैकिंग में जल्दी भेजे जाएँगे।`)}
                </p>
                <p className="text-xs text-[#46574F]">
                  {t('Save your order number to', 'Order नंबर सँभालकर रखें।')}{' '}
                  <a href="/track" className="font-semibold text-[#143326] underline underline-offset-2">{t('track your order', 'Order कहाँ पहुँचा, देखें')}</a>
                </p>
              </div>

              <div className="space-y-3">
                <h3 className="font-sans text-xs font-semibold text-[#55625B]">
                  {t('Order Summary', 'आपका सामान')} · {activeReceipt.placedAt}
                </h3>
                <ul className="divide-y divide-[#E5DEC9] border-t border-b border-[#E5DEC9]">
                  {activeReceipt.items.map(({ productId, name, nameHi, price, quantity }) => (
                    <li
                      key={productId}
                      className="py-3 flex items-center justify-between gap-4 text-sm"
                    >
                      <div>
                        <p className="font-medium text-[#143326]">{t(name, nameHi || name)}</p>
                        <p className="text-xs text-[#55625B] tabular-nums">
                          {t('Qty', 'नग')} {quantity} × {formatINR(price)}
                        </p>
                      </div>
                      <span className="font-medium text-[#143326] tabular-nums">
                        {formatINR(price * quantity)}
                      </span>
                    </li>
                  ))}
                </ul>

                <dl className="space-y-1.5 text-sm pt-1">
                  <div className="flex justify-between text-[#4A5A52]">
                    <dt>{t("Subtotal", "सामान का दाम")}</dt>
                    <dd className="tabular-nums">{formatINR(activeReceipt.subtotal)}</dd>
                  </div>
                  <div className="flex justify-between text-[#4A5A52]">
                    <dt>{t("Shipping", "डिलीवरी")}</dt>
                    <dd className="tabular-nums">
                      {activeReceipt.shippingFee === 0
                        ? t('Free', 'फ़्री')
                        : formatINR(activeReceipt.shippingFee)}
                    </dd>
                  </div>
                  <div className="flex justify-between font-semibold text-[#143326] pt-2 border-t border-[#E5DEC9]">
                    <dt>{activeReceipt.paymentMethod === 'online' ? t('Total (Paid Online)', 'कुल (online दे दिया)') : activeReceipt.paymentMethod === 'cod' ? t('Total Payable (COD)', 'कुल देना है (घर पर cash)') : t('Total Payable (UPI on Delivery)', 'कुल देना है (घर पर UPI)')}</dt>
                    <dd className="tabular-nums">{formatINR(activeReceipt.total)}</dd>
                  </div>
                </dl>
              </div>

              <div className="pt-2 border-t border-[#E5DEC9] text-xs text-[#46574F] space-y-1">
                <p className="font-semibold text-[#143326]">{t("Delivery Destination", "यहाँ पहुँचेगा")}</p>
                <p>{activeReceipt.customerName}</p>
                <p>{activeReceipt.address}</p>
                <p className="tabular-nums">
                  {activeReceipt.city} — {activeReceipt.pinCode}
                </p>
                <p className="tabular-nums">{t('Phone:', 'मोबाइल:')} +91 {activeReceipt.phone}</p>
              </div>
            </div>

            <div className="p-6 border-t border-[#E5DEC9] bg-[#FFFFFF] space-y-3">
              {receiptUrl && (
                <a href={receiptUrl} className="w-full h-12 inline-flex items-center justify-center bg-[#14703C] hover:bg-[#0F5C31] text-white text-sm font-medium transition-colors">
                  {t('Send Order on WhatsApp', 'Order WhatsApp पर भेजें')}
                </a>
              )}
              <button
                type="button"
                onClick={() => {
                  setStep('bag');
                  onClose();
                }}
                className="w-full h-12 bg-[#143326] hover:bg-[#1B4332] text-[#FAF8F3] text-sm font-medium transition-colors cursor-pointer"
              >
                {t("Continue Exploring Mewati Ghee", "दुकान पर वापस जाएँ")}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
