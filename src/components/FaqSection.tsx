'use client';
import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { faqItems } from '../data/content';
import { useSite } from './SiteContext';

export const FaqSection: React.FC = () => {
  const [openId, setOpenId] = useState<string | null>('what-milk');
  const { t, settings } = useSite();

  return (
    <section
      id="questions"
      className="py-20 lg:py-24 border-t border-[#E5DEC9] bg-[#F4EFE4]/50"
    >
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
          <div className="lg:col-span-4">
            <p className="text-xs font-medium text-[#637069]">
              {t("Straightforward Answers", "सीधे जवाब")}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#143326] mt-2.5 leading-tight">
              {t("Common Questions", "आपके सवाल")}
            </h2>
            <p className="text-sm leading-relaxed text-[#46574F] mt-4">
              {t("Everything you need to know about our buffalo milk ghee, clear glass jars, storage across seasons, and doorstep delivery.", "घी, काँच के जार, रखने का तरीका और घर तक डिलीवरी — सब कुछ यहाँ जानिए।")}
            </p>
          </div>

          <div className="lg:col-span-8 divide-y divide-[#D8CCB6] border-t border-b border-[#D8CCB6]">
            {faqItems(t, settings).map((item) => {
              const isOpen = openId === item.id;
              return (
                <div key={item.id}>
                  <button
                    type="button"
                    onClick={() => setOpenId(isOpen ? null : item.id)}
                    aria-expanded={isOpen}
                    aria-controls={`faq-panel-${item.id}`}
                    className="w-full py-5 text-left flex items-center justify-between gap-6 group cursor-pointer"
                  >
                    <span className="font-display text-xl sm:text-[22px] font-semibold text-[#143326] group-hover:text-[#1B4332] transition-colors">
                      {item.question}
                    </span>
                    <ChevronDown
                      className={`w-5 h-5 shrink-0 text-[#55625B] transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-[#143326]' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <div
                      id={`faq-panel-${item.id}`}
                      className="pb-6 pr-8 text-[15px] leading-relaxed text-[#33423B]"
                    >
                      {item.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
