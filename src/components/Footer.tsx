'use client';
import React from 'react';
import Link from 'next/link';
import { BrandEmblem } from './BrandMark';
import { useSite } from './SiteContext';
import { formatINR } from '../data/products';

interface FooterProps {
  onOpenCart: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onOpenCart }) => {
  const { t, settings } = useSite();
  return (
    <footer className="bg-[#143326] text-[#EFECE3] border-t border-[#1F4A38]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-[#25503E]">
          {/* Brand Column */}
          <div className="md:col-span-5 space-y-4">
            <div className="inline-flex items-center gap-3">
              <BrandEmblem className="w-9 h-9 text-[#FAF8F3]" />
              <div>
                <span className="font-display text-2xl font-semibold tracking-wide text-[#FAF8F3] block leading-none">
                  {t("Mewati Ghee", "मेवाती घी")}
                </span>
                <span className="text-xs text-[#DFB968] tracking-wide mt-1 block">
                  {t("Pure. Natural. Traditional.", "शुद्ध। देसी। पारंपरिक।")}
                </span>
              </div>
            </div>
            <p className="text-sm leading-relaxed text-[#C9D5CE] max-w-sm">
              {t("Mewati Buffalo Ghee is pure buffalo milk ghee packed exclusively in transparent glass jars with airtight lids for everyday Indian kitchens.", "भैंस के दूध का शुद्ध घी, साफ़ काँच के हवाबंद जार में, हर घर की रसोई के लिए।")}
            </p>
          </div>

          {/* Navigation Column */}
          <div className="md:col-span-3 space-y-3">
            <h3 className="font-sans text-xs font-semibold text-[#DFB968] tracking-wide">
              {t("Storefront", "दुकान")}
            </h3>
            <ul className="space-y-2.5 text-sm text-[#D8E1DC]">
              <li>
                <a href="/#catalogue" className="hover:text-[#FAF8F3] transition-colors">
                  {t("Buffalo Ghee Jars", "घी के जार")}
                </a>
              </li>
              <li>
                <a href="/#heritage" className="hover:text-[#FAF8F3] transition-colors">
                  {t("Mewat Heritage", "मेवात की परंपरा")}
                </a>
              </li>
              <li>
                <a href="/#kitchen-uses" className="hover:text-[#FAF8F3] transition-colors">
                  {t("Kitchen Uses", "रसोई में इस्तेमाल")}
                </a>
              </li>
              <li>
                <a href="/#questions" className="hover:text-[#FAF8F3] transition-colors">
                  {t("Common Questions", "आपके सवाल")}
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenCart}
                  className="hover:text-[#FAF8F3] transition-colors cursor-pointer"
                >
                  {t("View Shopping Bag", "अपना थैला देखें")}
                </button>
              </li>
              <li><Link href="/track" className="hover:text-[#FAF8F3] transition-colors">{t('Track Order', 'Order कहाँ पहुँचा')}</Link></li>
              {settings.policiesPublished && (
                <>
                  {settings.returnPolicy && <li><Link href="/policies/returns" className="hover:text-[#FAF8F3] transition-colors">{t('Returns & Refunds', 'वापसी और refund')}</Link></li>}
                  {settings.shippingPolicy && <li><Link href="/policies/shipping" className="hover:text-[#FAF8F3] transition-colors">{t('Shipping', 'डिलीवरी की जानकारी')}</Link></li>}
                  {settings.privacyPolicy && <li><Link href="/policies/privacy" className="hover:text-[#FAF8F3] transition-colors">{t('Privacy', 'प्राइवेसी')}</Link></li>}
                  {settings.terms && <li><Link href="/policies/terms" className="hover:text-[#FAF8F3] transition-colors">{t('Terms', 'नियम')}</Link></li>}
                </>
              )}
            </ul>
          </div>

          {/* Contact & Dispatch Column */}
          <div className="md:col-span-4 space-y-3">
            <h3 className="font-sans text-xs font-semibold text-[#DFB968] tracking-wide">
              {t("Customer Care & Dispatch", "ग्राहक सेवा")}
            </h3>
            <div className="space-y-2 text-sm text-[#D8E1DC]">
              <p>{settings.businessAddress}</p>
              {settings.email && <p>{t('Orders & Enquiries:', 'ईमेल:')} <a href={`mailto:${settings.email}`}>{settings.email}</a></p>}
              {settings.phone && <p>{t('Phone:', 'फ़ोन:')} <a href={`tel:+91${settings.phone}`} className="tabular-nums">+91 {settings.phone}</a></p>}
              {settings.fssai && <p className="tabular-nums">FSSAI Lic. No. {settings.fssai}</p>}
              <p className="tabular-nums">{t("Monday – Saturday, 9:30 AM – 6:30 PM IST", "सोमवार – शनिवार, सुबह 9:30 – शाम 6:30")}</p>
              <p className="text-xs text-[#A9BEB3] pt-2">
                {t(`Free shipping on orders of ${formatINR(settings.freeShippingThreshold)} or more.`, `${formatINR(settings.freeShippingThreshold)} या ज़्यादा के order पर डिलीवरी फ़्री।`)}{settings.codEnabled && t(' Cash on Delivery & UPI available.', ' घर पर cash या UPI दे सकते हैं।')}
              </p>
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#A9BEB3]">
          <p>© {new Date().getFullYear()} {t('Mewati Ghee. Pure Buffalo Ghee.', 'मेवाती घी। शुद्ध भैंस का घी।')}</p>
          <p>{t("Transparent Glass Jars · Buffalo Milk Fat", "साफ़ काँच के जार · भैंस के दूध का घी")}</p>
        </div>
      </div>
    </footer>
  );
};
