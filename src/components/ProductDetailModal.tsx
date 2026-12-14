'use client';
import React, { useEffect, useState } from 'react';
import { Check, Minus, Plus, X } from 'lucide-react';
import { Product, formatINR } from '../data/products';
import { useSite } from './SiteContext';
import { Stars } from './Stars';
import { ResilientImage } from './ResilientImage';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product, quantity: number) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product: rawProduct,
  onClose,
  onSelectProduct,
  onAddToCart,
}) => {
  const { t, loc, settings, products, ratings } = useSite();
  const product = rawProduct ? loc(rawProduct) : null;
  const rating = product ? ratings[product.id] : undefined;
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [justAdded, setJustAdded] = useState(false);

  useEffect(() => {
    setActiveImageIdx(0);
    setQuantity(1);
    setJustAdded(false);
  }, [product?.id]);

  useEffect(() => {
    if (!product) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [product?.id, onClose]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!product) return null;

  const currentImage = product.galleryImages[activeImageIdx] || product.primaryImage;
  const relatedOptions = products.filter((p) => p.category === product.category).map(loc);

  const handleAdd = () => {
    onAddToCart(product, quantity);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1400);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-0 sm:p-6 bg-[#0C2017]/65 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-product-title"
      onClick={onClose}
    >
      <div
        className="relative w-full h-full sm:h-auto sm:max-h-[90vh] max-w-[1040px] bg-[#FAF8F3] sm:border sm:border-[#D8CCB6] overflow-y-auto shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sticky modal utility header */}
        <div className="sticky top-0 z-10 flex items-center justify-between px-5 sm:px-8 py-4 bg-[#FAF8F3]/95 backdrop-blur-sm border-b border-[#E5DEC9]">
          <div className="flex items-center gap-2 text-xs text-[#55625B]">
            <span>{t("Mewati Buffalo Ghee", "मेवाती भैंस का घी")}</span>
            <span aria-hidden="true">·</span>
            <span>{product.categoryLabel}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{product.sku}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center justify-center w-10 h-10 text-[#143326] hover:bg-[#F4EFE4] rounded-sm transition-colors cursor-pointer"
            aria-label="Close product details"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Two-column PDP layout: Sticky gallery left, Contiguous purchase module right */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 p-5 sm:p-8">
          {/* Left Column: Product Gallery */}
          <div className="lg:col-span-6 lg:sticky lg:top-20 self-start space-y-3">
            <div className="aspect-[4/3] w-full bg-[#EFEAE0] overflow-hidden border border-[#E5DEC9]">
              <ResilientImage
                src={currentImage}
                alt={`${product.name} — ${product.packDescription}`}
                loading="eager"
                className="w-full h-full object-cover"
              />
            </div>

            {product.galleryImages.length > 1 && (
              <div className="grid grid-cols-3 gap-3">
                {product.galleryImages.map((img, idx) => (
                  <button
                    key={`${product.id}-thumb-${idx}`}
                    type="button"
                    onClick={() => setActiveImageIdx(idx)}
                    className={`aspect-[4/3] overflow-hidden border transition-all cursor-pointer ${
                      activeImageIdx === idx
                        ? 'border-[#143326] ring-1 ring-[#143326]'
                        : 'border-[#E5DEC9] opacity-75 hover:opacity-100'
                    }`}
                    aria-label={`View image ${idx + 1} of ${product.name}`}
                  >
                    <ResilientImage
                      src={img}
                      alt={`${product.name} view ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right Column: Contiguous Purchase Module */}
          <div className="lg:col-span-6 flex flex-col">
            <p className="text-xs font-medium text-[#55625B] flex items-center gap-2">
              <span>{t("Pure Buffalo Milk Ghee", "भैंस के दूध का शुद्ध घी")}</span>
              <span aria-hidden="true">·</span>
              <span>{product.inStock ? t('In Stock', 'मिल रहा है') : t('Out of Stock', 'अभी ख़त्म')}</span>
            </p>

            <h2
              id="pdp-product-title"
              className="font-display text-3xl sm:text-4xl font-semibold text-[#143326] mt-2 leading-tight"
            >
              {product.name}
            </h2>
            <p className="text-sm text-[#4A5A52] mt-1">{product.subtitle}</p>
            {rating && <Stars stat={rating} className="mt-2" />}

            {/* Price & Volume row */}
            <div className="mt-5 pb-5 border-b border-[#E5DEC9] flex items-baseline justify-between gap-4">
              <div className="flex items-baseline gap-3">
                <span className="text-2xl font-semibold text-[#143326] tabular-nums">
                  {formatINR(product.price)}
                </span>
                {product.compareAtPrice && (
                  <span className="text-sm text-[#6E7A73] line-through tabular-nums">
                    {formatINR(product.compareAtPrice)}
                  </span>
                )}
              </div>
              <span className="text-xs text-[#55625B]">
                {t('Inclusive of all taxes', 'सभी टैक्स शामिल')} · {product.netVolume}
              </span>
            </div>

            {/* Pack / Size Switcher */}
            <div className="mt-5">
              <span className="block text-xs font-medium text-[#46574F] mb-2.5">
                {product.category === 'single-jars' ? t('Select Jar Size', 'जार का साइज़ चुनें') : t('Select Pack Option', 'पैक चुनें')}
              </span>
              <div className="grid grid-cols-3 gap-2">
                {relatedOptions.map((option) => {
                  const isSelected = option.id === product.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => onSelectProduct(option)}
                      className={`px-3 py-2.5 text-left border transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-[#143326] text-[#FAF8F3] border-[#143326]'
                          : 'bg-[#FFFFFF] text-[#143326] border-[#D8CCB6] hover:border-[#143326]'
                      }`}
                    >
                      <span className="block text-xs font-medium truncate">
                        {option.netVolume.split(' (')[0]}
                      </span>
                      <span
                        className={`block text-xs mt-0.5 tabular-nums ${
                          isSelected ? 'text-[#EBD8AC]' : 'text-[#55625B]'
                        }`}
                      >
                        {formatINR(option.price)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quantity Stepper + Primary Add CTA */}
            <div className="mt-6 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <div
                className="inline-flex items-center justify-between border border-[#D8CCB6] bg-[#FFFFFF] h-12 px-1"
                aria-label="Quantity selector"
              >
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="w-10 h-10 inline-flex items-center justify-center text-[#143326] hover:bg-[#F4EFE4] transition-colors cursor-pointer"
                  aria-label="Decrease quantity"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-10 text-center text-sm font-semibold text-[#143326] tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                  className="w-10 h-10 inline-flex items-center justify-center text-[#143326] hover:bg-[#F4EFE4] transition-colors cursor-pointer"
                  aria-label="Increase quantity"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleAdd}
                disabled={!product.inStock}
                className="disabled:opacity-60 flex-1 h-12 px-6 bg-[#143326] hover:bg-[#1B4332] text-[#FAF8F3] text-sm font-medium transition-colors duration-150 inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
              >
                {justAdded ? (
                  <>
                    <Check className="w-4 h-4 text-[#DFB968]" aria-hidden="true" />
                    <span>{t("Added to Bag", "थैले में डाल दिया")}</span>
                  </>
                ) : (
                  <span>
                    {product.inStock ? <>{t('Add to Bag', 'थैले में डालें')} — {formatINR(product.price * quantity)}</> : t('Out of Stock', 'अभी ख़त्म')}
                  </span>
                )}
              </button>
            </div>

            <p className="text-xs text-[#55625B] mt-3">
              {t(`Free shipping on orders of ${formatINR(settings.freeShippingThreshold)} or more.`, `${formatINR(settings.freeShippingThreshold)} या ज़्यादा के order पर डिलीवरी फ़्री।`)}{settings.codEnabled && t(' Cash on Delivery & UPI available.', ' घर पर cash या UPI दे सकते हैं।')}
            </p>

            {/* Honest Product Description & Specifications */}
            <div className="mt-7 pt-6 border-t border-[#E5DEC9] space-y-5 text-sm leading-relaxed text-[#2C3A33]">
              <p>{product.fullDescription}</p>

              <dl className="divide-y divide-[#E5DEC9] border-t border-b border-[#E5DEC9]">
                <div className="py-3 grid grid-cols-3 gap-4">
                  <dt className="text-xs text-[#55625B]">{t("Product Type", "क्या है")}</dt>
                  <dd className="col-span-2 text-xs font-medium text-[#143326]">
                    {t("Pure Buffalo Ghee (Buffalo Milk)", "शुद्ध भैंस का घी")}
                  </dd>
                </div>
                <div className="py-3 grid grid-cols-3 gap-4">
                  <dt className="text-xs text-[#55625B]">{t("Ingredients", "किससे बना")}</dt>
                  <dd className="col-span-2 text-xs font-medium text-[#143326]">
                    {product.ingredients}
                  </dd>
                </div>
                <div className="py-3 grid grid-cols-3 gap-4">
                  <dt className="text-xs text-[#55625B]">{t("Packaging", "पैकिंग")}</dt>
                  <dd className="col-span-2 text-xs text-[#2C3A33]">{product.packaging}</dd>
                </div>
                <div className="py-3 grid grid-cols-3 gap-4">
                  <dt className="text-xs text-[#55625B]">{t("Storage", "कैसे रखें")}</dt>
                  <dd className="col-span-2 text-xs text-[#2C3A33]">
                    {product.storageInstructions}
                  </dd>
                </div>
              </dl>

              <div>
                <h3 className="font-sans text-xs font-semibold text-[#143326] mb-2">
                  {t("Kitchen Pairings", "किसमें डालें")}
                </h3>
                <ul className="space-y-1.5 text-xs text-[#3C4B43]">
                  {product.culinaryNotes.map((note) => (
                    <li key={note} className="flex items-start gap-2">
                      <span className="text-[#B8862D] select-none" aria-hidden="true">
                        —
                      </span>
                      <span>{note}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
