'use client';
import { Eye, PackageCheck, MapPinned, Banknote, CreditCard } from 'lucide-react';
import { useSite } from './SiteContext';

export function TrustStrip() {
  const { t, settings } = useSite();
  const points = [
    settings.codEnabled
      ? { icon: Banknote, title: t('Pay after you receive it', 'पहले सामान, फिर पैसे'), text: t('Cash or UPI at your door.', 'घर पर cash या UPI से दें।') }
      : { icon: CreditCard, title: t('Safe online payment', 'सुरक्षित payment'), text: t('Paid through Razorpay.', 'Razorpay से payment होता है।') },
    { icon: Eye, title: t('See it through the glass', 'आँखों से देखकर लें'), text: t('Colour and grain are clearly visible.', 'रंग और दाना काँच से साफ़ दिखता है।') },
    { icon: PackageCheck, title: t('Packed to stay safe', 'सँभालकर पैकिंग'), text: t('Cushioned sleeves in a strong carton.', 'गद्देदार पैकिंग, मज़बूत डिब्बा।') },
    { icon: MapPinned, title: t('Track your order', 'Order कहाँ पहुँचा, देखें'), text: t('With your order number and mobile.', 'Order नंबर और मोबाइल डालकर।') },
  ];
  return (
    <section className="py-14 border-t border-[#E5DEC9] bg-[#FFFFFF]" aria-labelledby="trust-title">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <h2 id="trust-title" className="font-display text-3xl font-semibold text-[#143326]">{t('Buy with confidence', 'भरोसे के साथ ख़रीदें')}</h2>
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
          {points.map(({ icon: Icon, title, text }) => (
            <div key={title} className="flex gap-3.5">
              <Icon className="w-7 h-7 shrink-0 text-[#B8862D]" aria-hidden="true" />
              <div>
                <p className="text-base font-semibold text-[#143326]">{title}</p>
                <p className="text-sm text-[#4A5A52] mt-1">{text}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
