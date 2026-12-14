'use client';
import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { Product } from '../data/products';
import type { PublicSettings, RatingStat, Review } from '../lib/types';

export type Lang = 'hi' | 'en';
interface SiteData { settings: PublicSettings; products: Product[]; reviews: Review[]; ratings: Record<string, RatingStat> }
interface Site extends SiteData {
  lang: Lang;
  setLang: (l: Lang) => void;
  /** Picks English or Hindi text. */
  t: (en: string, hi: string) => string;
  /** Returns the product with its text in the chosen language. */
  loc: (p: Product) => Product;
}

const Ctx = createContext<Site | null>(null);
export function useSite() {
  const v = useContext(Ctx);
  if (!v) throw new Error('SiteProvider is missing');
  return v;
}

export function SiteProvider({ initialLang, data, children }: { initialLang: Lang; data: SiteData; children: React.ReactNode }) {
  const [lang, setLang] = useState<Lang>(initialLang);
  useEffect(() => {
    document.documentElement.lang = lang;
    document.cookie = `mg_lang=${lang};path=/;max-age=31536000;samesite=lax`;
  }, [lang]);
  const value = useMemo<Site>(() => ({
    ...data, lang, setLang,
    t: (en, hi) => (lang === 'hi' ? hi : en),
    loc: (p) => {
      if (lang === 'en' || !p.hi) return p;
      const filled = Object.fromEntries(Object.entries(p.hi).filter(([, v]) => (Array.isArray(v) ? v.length : v)));
      // A label removed in English must not come back from the Hindi text.
      if (!p.highlightNote) delete filled.highlightNote;
      return { ...p, ...filled };
    },
  }), [lang, data]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
