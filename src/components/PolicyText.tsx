'use client';
import { useSite } from './SiteContext';
export function PolicyText({ en, hi, text }: { en: string; hi: string; text: string }) {
  const { t } = useSite();
  return (
    <>
      <h1 className="font-display text-4xl font-semibold text-[#143326]">{t(en, hi)}</h1>
      <div className="mt-6 text-base leading-relaxed whitespace-pre-line break-words text-[#33423B]">{text}</div>
    </>
  );
}
