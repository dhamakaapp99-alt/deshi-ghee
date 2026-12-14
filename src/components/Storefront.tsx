'use client';
import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { Header } from './Header';
import { ProductVisual, ResilientImage } from './ResilientImage';
import { ProductDetailModal } from './ProductDetailModal';
import { CartDrawer, CartItem } from './CartDrawer';
import type { ConfirmedOrder } from '../lib/types';
import { useSite } from './SiteContext';
import { Stars } from './Stars';
import { TrustStrip } from './TrustStrip';
import { ReviewsSection } from './ReviewsSection';
import { TopBar } from './TopBar';
import { WhatsAppButton } from './WhatsAppButton';
import { HeritageSection } from './HeritageSection';
import { FaqSection } from './FaqSection';
import { Footer } from './Footer';
import {
  MEDIA,
  Product,
  ProductCategory,
  formatINR,
} from '../data/products';

type FilterOption = 'all' | ProductCategory;
type SortOption = 'featured' | 'price-asc' | 'price-desc';

const CART_STORAGE_KEY = 'mewati_ghee_bag_v1';
const ORDER_STORAGE_KEY = 'mewati_ghee_last_order_v1';

function loadCart(products: Product[]): CartItem[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(CART_STORAGE_KEY) || '[]') as Array<{ productId: string; quantity: number }>;
    return parsed.flatMap((entry) => {
      const product = products.find((p) => p.id === entry.productId && p.inStock);
      return product && entry.quantity > 0 ? [{ product, quantity: Math.min(20, entry.quantity) }] : [];
    });
  } catch {
    return [];
  }
}

function loadLastOrder(): ConfirmedOrder | null {
  try {
    const raw = localStorage.getItem(ORDER_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as ConfirmedOrder) : null;
  } catch {
    return null;
  }
}

export default function Storefront() {
  const { t, loc, settings, products, ratings } = useSite();
  const [loaded, setLoaded] = useState(false);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [lastOrder, setLastOrder] = useState<ConfirmedOrder | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [activeFilter, setActiveFilter] = useState<FilterOption>('all');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [addedId, setAddedId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // The saved bag lives in the browser, so it can only be read after the page has loaded.
  useEffect(() => {
    setCart(loadCart(products));
    setLastOrder(loadLastOrder());
    setLoaded(true);
    if (new URLSearchParams(window.location.search).has('bag')) {
      setCartOpen(true);
      window.history.replaceState(null, '', '/');
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!loaded) return;
    try {
      const compact = cart.map((item) => ({
        productId: item.product.id,
        quantity: item.quantity,
      }));
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(compact));
    } catch {
      // Ignore storage errors in restricted browsing contexts
    }
  }, [cart, loaded]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const totalBagCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const filteredProducts = useMemo(() => {
    const list =
      activeFilter === 'all'
        ? [...products]
        : products.filter((product) => product.category === activeFilter);

    if (sortBy === 'price-asc') {
      list.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      list.sort((a, b) => b.price - a.price);
    }
    return list;
  }, [activeFilter, sortBy, products]);

  const handleAddToCart = (picked: Product, quantity = 1) => {
    // Keep the original text in the bag so switching language still works.
    const product = products.find((p) => p.id === picked.id) ?? picked;
    if (!product.inStock) return;
    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: Math.min(20, item.quantity + quantity) }
            : item
        );
      }
      return [...prev, { product, quantity }];
    });

    setAddedId(product.id);
    window.setTimeout(() => setAddedId((curr) => (curr === product.id ? null : curr)), 1200);
    setToastMessage(t(`Added ${product.name} to your bag.`, `${loc(product).name} थैले में डाल दिया।`));
  };

  const handleUpdateQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      handleRemoveItem(productId);
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.product.id === productId
          ? { ...item, quantity: Math.min(20, quantity) }
          : item
      )
    );
  };

  const handleRemoveItem = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const handleOrderConfirmed = (order: ConfirmedOrder) => {
    setLastOrder(order);
    setCart([]);
    try {
      localStorage.setItem(ORDER_STORAGE_KEY, JSON.stringify(order));
      // The page may leave for WhatsApp right away, so empty the saved bag now.
      localStorage.setItem(CART_STORAGE_KEY, '[]');
    } catch {
      // Ignore storage errors
    }
  };

  return (
    <div id="top" className="min-h-screen flex flex-col bg-[#FAF8F3] text-[#17261F]">
      <TopBar />
      <Header cartCount={totalBagCount} onOpenCart={() => setCartOpen(true)} />

      <main className="flex-1">
        {/* SECTION 1: STOREFRONT HERO */}
        <section className="border-b border-[#E5DEC9]">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
              {/* Hero Editorial Copy */}
              <div className="lg:col-span-6 flex flex-col justify-center">
                <p className="text-xs font-medium text-[#55625B] flex items-center gap-2">
                  <span>{t("Mewati Buffalo Ghee", "मेवाती भैंस का घी")}</span>
                  <span aria-hidden="true">·</span>
                  <span>{t("Pure. Natural. Traditional.", "शुद्ध। देसी। पारंपरिक।")}</span>
                </p>

                <h1 className="font-display text-[clamp(2.5rem,4.4vw,4rem)] font-semibold text-[#143326] mt-4 leading-[1.06] tracking-[-0.01em] max-w-[14ch]">
                  {t("Pure Buffalo Ghee, Sealed in Clear Glass", "शुद्ध भैंस का घी, साफ़ काँच के जार में")}
                </h1>

                <p className="text-base leading-relaxed text-[#33423B] mt-5 max-w-[48ch]">
                  {t("Prepared exclusively from buffalo milk fat and filled into transparent glass jars with cream and forest-green heritage labels—made for everyday dal tadka, warm rotis, parathas, and traditional Indian sweets.", "सिर्फ़ भैंस के दूध से बना देसी घी। काँच के जार में भरा, ताकि आप ख़ुद देख सकें। दाल के तड़के, गरम रोटी, पराठे और घर की मिठाई के लिए।")}
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-5">
                  <a
                    href="#catalogue"
                    className="inline-flex items-center gap-2.5 h-12 px-6 bg-[#143326] hover:bg-[#1B4332] text-[#FAF8F3] text-sm font-medium transition-colors duration-150 whitespace-nowrap"
                  >
                    <span>{t("Shop Buffalo Ghee", "घी ख़रीदें")}</span>
                    <ArrowRight className="w-4 h-4 text-[#DFB968]" aria-hidden="true" />
                  </a>

                  <button
                    type="button"
                    onClick={() => setSelectedProduct(products.find((p) => p.id === 'mewati-buffalo-ghee-500ml') ?? products[0] ?? null)}
                    className="text-sm font-medium text-[#143326] underline underline-offset-4 decoration-[#B8862D] hover:text-[#1B4332] transition-colors whitespace-nowrap cursor-pointer py-2"
                  >
                    {t("Inspect 500 ml Signature Jar", "500 मि.ली. का जार देखें")}
                  </button>
                </div>
              </div>

              {/* Hero Dominant Focal Anchor Photograph */}
              <div className="lg:col-span-6">
                <div className="w-full h-full min-h-[300px] sm:min-h-[400px] lg:min-h-[480px] overflow-hidden border border-[#E5DEC9] bg-[#EFEAE0]">
                  <ResilientImage
                    src={MEDIA.heroJar500}
                    alt="Transparent glass jar of golden Mewati Buffalo Ghee with cream, forest-green and gold label beside a wooden spoon and hammered brass bowl"
                    loading="eager"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>

            {/* Full-Width Factual Strip Below Hero Split */}
            <div className="mt-12 lg:mt-16 pt-8 border-t border-[#E5DEC9] grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
              <div>
                <p className="font-display text-xl font-semibold text-[#143326]">
                  {t("Pure Buffalo Ghee", "शुद्ध भैंस का घी")}
                </p>
                <p className="text-xs text-[#55625B] mt-1">
                  {t("Single-milk buffalo ghee only", "और किसी दूध की मिलावट नहीं")}
                </p>
              </div>
              <div>
                <p className="font-display text-xl font-semibold text-[#143326]">
                  {t("Transparent Glass Jars", "साफ़ काँच के जार")}
                </p>
                <p className="text-xs text-[#55625B] mt-1">
                  {t("Reusable 250 ml, 500 ml & 1 L jars", "250 मि.ली., 500 मि.ली. और 1 लीटर")}
                </p>
              </div>
              <div>
                <p className="font-display text-xl font-semibold text-[#143326]">
                  {t("Natural Granular Texture", "असली दानेदार घी")}
                </p>
                <p className="text-xs text-[#55625B] mt-1">
                  {t("Golden hue visible through glass", "सुनहरा रंग काँच से दिखे")}
                </p>
              </div>
              <div>
                <p className="font-display text-xl font-semibold text-[#143326]">
                  {t(`Free Delivery Above ${formatINR(settings.freeShippingThreshold)}`, `${formatINR(settings.freeShippingThreshold)} पर डिलीवरी फ़्री`)}
                </p>
                <p className="text-xs text-[#55625B] mt-1">
                  {t("Cash on Delivery & UPI available", "घर पर cash या UPI दें")}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 2: PRODUCT CATALOGUE */}
        <section id="catalogue" className="py-20 lg:py-28">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
            {/* Catalogue Header + Interactive Filter & Sort Controls */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#E5DEC9]">
              <div>
                <p className="text-xs font-medium text-[#637069]">
                  {t("Mewati Buffalo Ghee · Direct Storefront", "मेवाती भैंस का घी · सीधे हमसे")}
                </p>
                <h2 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-semibold text-[#143326] mt-2 leading-tight">
                  {t("Buffalo Ghee Catalogue", "घी के जार")}
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {/* Interactive Segmented Filter Control */}
                <div
                  role="group"
                  aria-label="Filter buffalo ghee products"
                  className="inline-flex items-center p-1 bg-[#F4EFE4] border border-[#E5DEC9]"
                >
                  {(
                    [
                      { id: 'all', label: t('All Jars', 'सारे जार') },
                      { id: 'single-jars', label: t('Single Jars', 'एक जार') },
                      { id: 'value-packs', label: t('Value Packs', 'बचत पैक') },
                    ] as const
                  ).map((tab) => {
                    const active = activeFilter === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setActiveFilter(tab.id)}
                        className={`px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          active
                            ? 'bg-[#143326] text-[#FAF8F3]'
                            : 'text-[#3C4B43] hover:text-[#143326]'
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>

                {/* Sort Select */}
                <label className="sr-only" htmlFor="catalogue-sort">
                  {t("Sort products", "क्रम चुनें")}
                </label>
                <select
                  id="catalogue-sort"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  className="h-[38px] px-3 bg-[#FFFFFF] border border-[#D8CCB6] text-xs font-medium text-[#143326] cursor-pointer"
                >
                  <option value="featured">{t("Sort: Featured", "क्रम: ख़ास")}</option>
                  <option value="price-asc">{t("Price: Low to High", "दाम: कम से ज़्यादा")}</option>
                  <option value="price-desc">{t("Price: High to Low", "दाम: ज़्यादा से कम")}</option>
                </select>
              </div>
            </div>

            {/* 3-Column Uniform Product Grid */}
            <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredProducts.map((raw) => {
                const product = loc(raw);
                const isJustAdded = addedId === product.id;
                return (
                  <article
                    key={product.id}
                    className="group bg-[#FFFFFF] border border-[#E5DEC9] flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_28px_-14px_rgba(20,51,38,0.18)]"
                  >
                    {/* Uniform 4:3 Product Image Lead */}
                    <button
                      type="button"
                      onClick={() => setSelectedProduct(product)}
                      className="block w-full aspect-[4/3] text-left overflow-hidden cursor-pointer border-b border-[#EFEAE0]"
                      aria-label={`View details for ${product.name}`}
                    >
                      <ProductVisual
                        primaryImage={product.primaryImage}
                        secondaryImage={product.secondaryImage}
                        isPackDiptych={product.isPackDiptych}
                        alt={`${product.name} — ${product.packDescription}`}
                        packCaption={product.isPackDiptych ? product.netVolume : undefined}
                      />
                    </button>

                    {/* Uniform Metadata & Action Footer */}
                    <div className="p-6 flex-1 flex flex-col">
                      <div className="flex items-center justify-between gap-2 text-xs text-[#5E6B64]">
                        <span>
                          {t('Buffalo Ghee', 'भैंस का घी')} · {product.netVolume.split(' (')[0]}
                        </span>
                        {product.highlightNote && (
                          <span className="font-medium text-[#9E6E1E]">
                            {product.highlightNote}
                          </span>
                        )}
                      </div>

                      <h3 className="mt-2 font-sans text-base font-semibold text-[#143326] leading-snug">
                        <button
                          type="button"
                          onClick={() => setSelectedProduct(product)}
                          className="text-left hover:text-[#1B4332] transition-colors cursor-pointer"
                        >
                          {product.name}
                        </button>
                      </h3>

                      {ratings[product.id] && <Stars stat={ratings[product.id]} className="mt-1.5" />}

                      <p className="mt-1.5 text-sm text-[#4A5A52] leading-relaxed flex-1">
                        {product.shortDescription}
                      </p>

                      {/* Aligned Price Baseline & Actions */}
                      <div className="mt-6 pt-4 border-t border-[#EFEAE0] flex items-center justify-between gap-3">
                        <div className="flex items-baseline gap-2">
                          <span className="text-[16px] font-semibold text-[#143326] tabular-nums">
                            {formatINR(product.price)}
                          </span>
                          {product.compareAtPrice && (
                            <span className="text-xs text-[#7D8882] line-through tabular-nums">
                              {formatINR(product.compareAtPrice)}
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => setSelectedProduct(product)}
                            className="h-10 px-3 text-xs font-medium text-[#143326] border border-[#D8CCB6] hover:border-[#143326] transition-colors whitespace-nowrap cursor-pointer"
                          >
                            {t("Details", "देखें")}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleAddToCart(product, 1)}
                            disabled={!product.inStock}
                            className="disabled:opacity-60 h-10 px-4 bg-[#143326] hover:bg-[#1B4332] text-[#FAF8F3] text-xs font-medium transition-colors inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                          >
                            {!product.inStock ? (
                              <span>{t('Out of Stock', 'अभी ख़त्म')}</span>
                            ) : isJustAdded ? (
                              <>
                                <Check className="w-3.5 h-3.5 text-[#DFB968]" aria-hidden="true" />
                                <span>{t("Added", "डाल दिया")}</span>
                              </>
                            ) : (
                              <span>{t("Add to Bag", "थैले में डालें")}</span>
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <TrustStrip />

        {/* SECTION 3: HERITAGE, PACKAGING & KITCHEN USES */}
        <HeritageSection />

        <ReviewsSection />

        {/* SECTION 4: COMMON QUESTIONS */}
        <FaqSection />
      </main>

      <Footer onOpenCart={() => setCartOpen(true)} />

      {/* Product Detail Modal */}
      <ProductDetailModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onSelectProduct={(nextProduct) => setSelectedProduct(nextProduct)}
        onAddToCart={handleAddToCart}
      />

      {/* Slide-Over Cart & Checkout Drawer */}
      <CartDrawer
        isOpen={cartOpen}
        items={cart}
        lastOrder={lastOrder}
        onClose={() => setCartOpen(false)}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onOrderConfirmed={handleOrderConfirmed}
      />

      <WhatsAppButton />

      {/* Non-intrusive Add-to-Bag Feedback Toast */}
      {toastMessage && !cartOpen && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-40 max-w-sm bg-[#143326] text-[#FAF8F3] border border-[#2C5845] px-4 py-3 shadow-lg flex items-center justify-between gap-4 text-xs"
        >
          <span>{toastMessage}</span>
          <button
            type="button"
            onClick={() => {
              setToastMessage(null);
              setCartOpen(true);
            }}
            className="font-semibold text-[#EBD8AC] hover:text-[#FAF8F3] underline underline-offset-2 whitespace-nowrap cursor-pointer"
          >
            {t("View Bag", "थैला देखें")}
          </button>
        </div>
      )}
    </div>
  );
}
