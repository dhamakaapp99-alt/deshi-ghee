'use client';
import React from 'react';
import { useSite } from './SiteContext';

interface BrandEmblemProps {
  className?: string;
}

/**
 * Mewati-inspired geometric heritage lattice & botanical leaf emblem.
 * Strictly typographic/geometric — no animal illustrations.
 */
export const BrandEmblem: React.FC<BrandEmblemProps> = ({ className = 'w-8 h-8' }) => (
  <svg
    viewBox="0 0 48 48"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    {/* Outer octagonal heritage lattice frame */}
    <path
      d="M24 3L38.85 9.15L45 24L38.85 38.85L24 45L9.15 38.85L3 24L9.15 9.15L24 3Z"
      stroke="#B8862D"
      strokeWidth="1.4"
    />
    {/* Inner pointed Mewati arch */}
    <path
      d="M15 34V22.5C15 16.5 19.5 12.2 24 9.5C28.5 12.2 33 16.5 33 22.5V34H15Z"
      stroke="currentColor"
      strokeWidth="1.5"
    />
    {/* Stylized central botanical stem & paired leaves */}
    <path
      d="M24 33.5V16.5"
      stroke="#B8862D"
      strokeWidth="1.4"
      strokeLinecap="round"
    />
    <path
      d="M24 26.5C20.4 26.2 18.6 23.6 18.8 20.6C21.6 20.7 23.7 22.8 24 26.5Z"
      fill="currentColor"
    />
    <path
      d="M24 26.5C27.6 26.2 29.4 23.6 29.2 20.6C26.4 20.7 24.3 22.8 24 26.5Z"
      fill="currentColor"
    />
    <path
      d="M24 19.5C22.4 17.8 22.4 15.6 24 14C25.6 15.6 25.6 17.8 24 19.5Z"
      fill="#B8862D"
    />
    {/* Subtle baseline ornament */}
    <path d="M18 37.5H30" stroke="#B8862D" strokeWidth="1.2" strokeLinecap="round" />
  </svg>
);

/**
 * Architectural preview of Mewati Ghee's signature cream, forest-green & gold jar label.
 */
export const JarLabelSpecCard: React.FC = () => {
  const { t } = useSite();
  return (
  <div className="bg-[#F6F1E3] border border-[#D8CCB6] p-6 sm:p-8 relative">
    <div className="border border-[#B8862D]/70 p-6 sm:p-8 flex flex-col items-center text-center">
      {/* Inner corner ticks */}
      <div className="w-full flex items-center justify-between text-[#B8862D] mb-4" aria-hidden="true">
        <span className="block w-3 h-3 border-t border-l border-[#B8862D]" />
        <span className="block w-3 h-3 border-t border-r border-[#B8862D]" />
      </div>

      <BrandEmblem className="w-11 h-11 text-[#143326] mb-3" />

      <p className="font-display text-3xl sm:text-4xl font-semibold tracking-wide text-[#143326] leading-none">
        {t("Mewati Ghee", "मेवाती घी")}
      </p>
      <div className="w-16 h-px bg-[#B8862D] my-3" aria-hidden="true" />
      <p className="text-sm font-medium tracking-[0.14em] text-[#1B4332]">
        {t("Mewati Buffalo Ghee", "मेवाती भैंस का घी")}
      </p>
      <p className="text-xs text-[#46574F] mt-1.5">
        {t("Pure. Natural. Traditional.", "शुद्ध। देसी। पारंपरिक।")}
      </p>

      <div className="w-full h-px bg-[#D8CCB6] my-5" aria-hidden="true" />

      <div className="grid grid-cols-3 gap-4 w-full text-xs text-[#2B3E35]">
        <div>
          <span className="block text-[#637069]">{t("Product Type", "क्या है")}</span>
          <span className="font-medium text-[#143326] mt-0.5 block">{t("Buffalo Ghee", "भैंस का घी")}</span>
        </div>
        <div>
          <span className="block text-[#637069]">{t("Ingredient", "किससे बना")}</span>
          <span className="font-medium text-[#143326] mt-0.5 block">{t("Buffalo Milk Fat", "भैंस का दूध")}</span>
        </div>
        <div>
          <span className="block text-[#637069]">{t("Vessel", "पैकिंग")}</span>
          <span className="font-medium text-[#143326] mt-0.5 block">{t("Clear Glass Jar", "साफ़ काँच")}</span>
        </div>
      </div>

      <div className="w-full flex items-center justify-between text-[#B8862D] mt-5" aria-hidden="true">
        <span className="block w-3 h-3 border-b border-l border-[#B8862D]" />
        <span className="block w-3 h-3 border-b border-r border-[#B8862D]" />
      </div>
    </div>
  </div>
  );
};
