'use client';
import Link from 'next/link';
import { formatINR } from '../data/products';
import { useSite } from './SiteContext';

export function TopBar() {
  const { t, lang, setLang, settings } = useSite();
  return (
    <div className="bg-[#143326] text-[#FAF8F3] text-xs">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 min-h-9 flex items-center justify-between gap-4">
        <p>
          {settings.codEnabled && <>{t('Cash on Delivery', 'पैसे सामान मिलने पर')} · </>}
          {t(`Free delivery from ${formatINR(settings.freeShippingThreshold)}`, `${formatINR(settings.freeShippingThreshold)} पर डिलीवरी फ़्री`)}
        </p>
        <div className="flex items-center gap-4 shrink-0">
          <Link href="/track" className="hidden sm:inline hover:text-[#EBD8AC]">{t('Track Order', 'Order कहाँ पहुँचा')}</Link>
          <button type="button" onClick={() => setLang(lang === 'hi' ? 'en' : 'hi')} className="py-2 font-semibold text-[#EBD8AC] underline underline-offset-2 cursor-pointer">
            {lang === 'hi' ? 'English' : 'हिंदी'}
          </button>
        </div>
      </div>
    </div>
  );
}
