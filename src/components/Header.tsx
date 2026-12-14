'use client';
import React, { useState } from 'react';
import { Menu, ShoppingBag, X } from 'lucide-react';
import { BrandEmblem } from './BrandMark';
import { useSite } from './SiteContext';

interface HeaderProps {
  cartCount: number;
  onOpenCart: () => void;
}

const NAV_LINKS = [
  { href: '/#catalogue', label: 'Catalogue', hi: 'घी के जार' },
  { href: '/#heritage', label: 'Heritage', hi: 'हमारी परंपरा' },
  { href: '/#kitchen-uses', label: 'Kitchen Uses', hi: 'रसोई में' },
  { href: '/#questions', label: 'Questions', hi: 'सवाल' },
];

export const Header: React.FC<HeaderProps> = ({ cartCount, onOpenCart }) => {
  const { t } = useSite();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-[#FAF8F3]/95 backdrop-blur-sm border-b border-[#E5DEC9]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="/#top"
          className="inline-flex items-center gap-2.5 text-[#143326] whitespace-nowrap shrink-0 group"
          aria-label="Mewati Ghee — Home"
        >
          <BrandEmblem className="w-7 h-7 text-[#143326] transition-transform duration-200 group-hover:scale-105" />
          <span className="font-display text-2xl font-semibold tracking-tight leading-none">
            {t("Mewati Ghee", "मेवाती घी")}
          </span>
        </a>

        {/* Zone 2: 4 Single-line Navigation Links */}
        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#3D4F46]"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="relative py-1 hover:text-[#143326] transition-colors duration-150 whitespace-nowrap shrink-0 after:content-[''] after:absolute after:left-0 after:bottom-0 after:w-full after:h-px after:bg-[#B8862D] after:scale-x-0 hover:after:scale-x-100 after:origin-left after:transition-transform after:duration-200"
            >
              {t(link.label, link.hi)}
            </a>
          ))}
        </nav>

        {/* Zone 3: Single Primary Action (Shopping Bag) + Mobile Menu Trigger */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenCart}
            className="inline-flex items-center gap-2 min-h-[40px] px-4 py-2 bg-[#143326] text-[#FAF8F3] text-sm font-medium rounded-sm hover:bg-[#1B4332] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
            aria-label={`Open shopping bag with ${cartCount} item${cartCount === 1 ? '' : 's'}`}
          >
            <ShoppingBag className="w-4 h-4 text-[#DFB968]" aria-hidden="true" />
            <span>{t("Bag", "थैला")}</span>
            <span className="tabular-nums text-[#EBD8AC]">({cartCount})</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 text-[#143326] hover:bg-[#F4EFE4] rounded-sm transition-colors cursor-pointer"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile Navigation"
          className="md:hidden border-t border-[#E5DEC9] bg-[#FAF8F3] px-4 py-3 flex flex-col gap-1"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setMobileMenuOpen(false)}
              className="py-2.5 px-2 text-base font-medium text-[#143326] hover:bg-[#F4EFE4] rounded-sm transition-colors"
            >
              {t(link.label, link.hi)}
            </a>
          ))}
        </nav>
      )}
    </header>
  );
};
