import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Loader2,
  Minus,
  Plus,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import { useGetComboPairByIdQuery } from '../store/api/catalogApi.js';
import { normalizeProduct } from '../utils/normalizeProduct.js';
import { formatINR } from '../utils/currency.js';
import { useCart } from '../context/CartContext.jsx';
import { useWishlist } from '../context/WishlistContext.jsx';
import PincodeChecker from '../components/product/PincodeChecker.jsx';
import SeoHead from '../components/seo/SeoHead.jsx';
import { buildBreadcrumbSchema, buildProductSchema } from '../utils/seoConfig.js';
import { trackViewContent } from '../utils/metaPixel.js';
import { resolveComboCategoryInfo } from '../utils/comboCustomPicker.js';
import ComboCustomBuilderModal from '../components/home/ComboCustomBuilderModal.jsx';

export default function ComboPairDetail() {
  const { id } = useParams();
  const { data: comboRes, isLoading, isError } = useGetComboPairByIdQuery(id, { skip: !id });
  const combo = comboRes?.data;

  const { addItem } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();

  const [activeIndex, setActiveIndex] = useState(0);
  const [qty, setQty] = useState(1);
  const [isCustomModalOpen, setIsCustomModalOpen] = useState(false);

  useEffect(() => {
    setActiveIndex(0);
    setQty(1);
  }, [id]);

  useEffect(() => {
    if (!combo?._id) return;
    trackViewContent({
      id: combo._id,
      name: combo.name,
      price: Number(combo.salePrice ?? 0),
      category: '3-Pair Socks Combo',
    });
  }, [combo?._id]);

  if (isLoading) {
    return (
      <div className="w-[min(100%-32px,1460px)] sm:w-[min(100%-92px,1460px)] mx-auto pt-[140px] pb-[140px] min-h-[65vh] flex flex-col items-center justify-center gap-3">
        <Loader2 size={28} className="animate-spin text-[#068F8F]" />
        <span className="font-mono text-xs uppercase tracking-widest text-[#112340]">
          Loading 3-Pair Combo...
        </span>
      </div>
    );
  }

  if (isError || !combo || !combo.isActive || combo.isDeleted) {
    return (
      <div className="w-[min(100%-32px,1460px)] sm:w-[min(100%-92px,1460px)] mx-auto pt-[110px] pb-[120px] min-h-[65vh] flex flex-col items-center justify-center text-center">
        <SeoHead
          title="3-Pair Combo Not Found | BLCK Official"
          description="This BLCK 3-pair socks combo could not be found."
          canonicalPath={`/combo-pair/${id}`}
          robots="noindex, nofollow"
        />
        <h1 className="font-serif text-[clamp(38px,6vw,72px)] text-[#112340] tracking-tight mb-6">
          3-PAIR COMBO NOT FOUND.
        </h1>
        <Link
          to="/"
          className="min-h-[52px] px-7 rounded-full inline-flex items-center gap-3 font-serif text-xs font-bold tracking-[0.07em] uppercase bg-[#041a20] text-white hover:bg-[#068F8F] transition-colors no-underline"
        >
          <span>BACK TO HOME</span>
          <ArrowRight size={17} />
        </Link>
      </div>
    );
  }

  const includedProducts = (combo.products || []).map(normalizeProduct).filter(Boolean);
  const activeProduct = includedProducts[activeIndex] || includedProducts[0];
  const price = Number(combo.salePrice ?? 0);
  const compareAt = Number(combo.comparePrice ?? 0);
  const savings = Math.max(0, compareAt - price);
  const { categoryId, categoryName } = resolveComboCategoryInfo(
    { detailPath: `/combo-pair/${combo._id}`, collectionName: includedProducts[0]?.category || '' },
    combo
  );
  const allowCustomSelection = combo.allowCustomSelection !== false;

  const comboBuilderData = {
    id: combo._id,
    _id: combo._id,
    name: combo.name,
    price,
    compareAt,
    savings,
    socks: includedProducts,
    image: includedProducts[0]?.image || '/assets/blck-monogram.png',
    detailPath: `/combo-pair/${combo._id}`,
    categoryId,
    categoryName,
    collectionName: categoryName || includedProducts[0]?.category || 'Collection',
  };

  const comboCartPayload = {
    id: combo._id,
    _id: combo._id,
    name: combo.name,
    image: includedProducts[0]?.image || '/assets/blck-monogram.png',
    samplePrice: price,
    price,
    category: '3-PAIR COMBO',
    detailPath: `/combo-pair/${combo._id}`,
    socks: includedProducts,
    selectedSocks: includedProducts.slice(0, 3).map((s) => ({
      id: s.id,
      name: s.name,
      image: s.image,
    })),
    pairBadge: '3-PAIR COMBO',
  };

  return (
    <section className="w-[min(100%-32px,1380px)] sm:w-[min(100%-92px,1380px)] mx-auto pt-[102px] sm:pt-[118px] pb-20">
      <SeoHead
        title={`${combo.name} — 3-Pair Streetwear Socks Combo | BLCK India`}
        description={`Shop ${combo.name} 3-pair socks combo by BLCK at ₹${price} across India and Delhi. Includes curated everyday comfortable streetwear socks.`.slice(0, 160)}
        canonicalPath={`/combo-pair/${id}`}
        ogType="product"
        ogImage={comboCartPayload.image}
        schemas={[
          buildProductSchema({
            name: combo.name,
            description:
              combo.description ||
              `${combo.name} 3-pair streetwear socks combo by BLCK Official in India.`,
            image: comboCartPayload.image,
            images: includedProducts.map((item) => item.image),
            url: `/combo-pair/${id}`,
            sku: `COMBO-${String(combo._id).slice(-6).toUpperCase()}`,
            price,
            stock: combo.stock ?? 10,
            category: '3-Pair Socks Combo',
          }),
          buildBreadcrumbSchema([
            { name: 'Home', url: '/' },
            { name: 'Shop', url: '/shop' },
            { name: combo.name, url: `/combo-pair/${id}` },
          ]),
        ]}
      />
      {/* Breadcrumbs */}
      <div className="flex items-center gap-3 font-mono font-bold text-[11px] tracking-[0.1em] text-gray-500 pb-6 border-b border-[#deded8] flex-wrap">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-[#112340] hover:text-[#068F8F] transition-colors no-underline"
        >
          <ArrowLeft size={14} /> HOME
        </Link>
        <span>/</span>
        <span className="uppercase">3-PAIR COMBO</span>
        <span>/</span>
        <span className="text-[#068F8F] uppercase">{combo.name}</span>
      </div>

      {/* Main Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-start mt-8">
        {/* Left: Interactive Showcase of the 3 Included Socks */}
        <div className="lg:col-span-6 lg:sticky lg:top-[110px]">
          <div className="w-full max-w-[520px] mx-auto">
            <div className="relative aspect-square w-full rounded-2xl bg-white border border-[#e5e5e0] overflow-hidden flex items-center justify-center p-8">
              <span className="absolute top-3.5 left-3.5 px-3 py-1 rounded-full bg-[#041a20] text-white font-mono text-[10px] font-bold uppercase tracking-wider">
                3-PAIR COMBO · {activeIndex + 1} / {includedProducts.length}
              </span>
              {activeProduct && (
                <img
                  src={activeProduct.image}
                  alt={activeProduct.name}
                  className="max-h-full max-w-full object-contain transition-transform duration-500"
                />
              )}
            </div>

            {/* Included 3-Pair Thumbnails */}
            <div className="grid grid-cols-3 gap-3 mt-3.5">
              {includedProducts.map((item, idx) => {
                const isSelected = idx === activeIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    className={`rounded-xl bg-white border p-2.5 flex flex-col items-center gap-1.5 transition-all cursor-pointer ${
                      isSelected
                        ? 'border-[#068F8F] ring-2 ring-[#068F8F]/20'
                        : 'border-[#e5e5e0] opacity-75 hover:opacity-100'
                    }`}
                  >
                    <div className="h-20 w-full flex items-center justify-center">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="max-h-full max-w-full object-contain"
                      />
                    </div>
                    <span className="text-[11px] font-mono font-bold text-[#112340] truncate w-full text-center">
                      {item.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Details + Included Socks Breakdown + Add to Bag */}
        <div className="lg:col-span-6 flex flex-col">
          <div className="inline-flex items-center gap-2 text-[11px] font-mono font-bold tracking-[0.14em] uppercase text-[#068F8F] mb-2">
            <Sparkles size={13} />
            <span>{combo.subtitle || 'SIGNATURE 3-PAIR COMBO'}</span>
          </div>

          <h1 className="font-serif text-3xl sm:text-4xl lg:text-[44px] font-bold leading-[1.08] text-[#112340] tracking-tight mb-3">
            {combo.name}
          </h1>

          {/* Pricing */}
          <div className="flex items-center gap-3 flex-wrap mb-5">
            <span className="text-2xl sm:text-3xl font-extrabold text-[#112340] font-sans">
              {formatINR(price)}
            </span>
            {compareAt > 0 && (
              <span className="text-base text-gray-500 line-through font-sans">
                {formatINR(compareAt)}
              </span>
            )}
            {savings > 0 && (
              <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-mono text-[11px] font-bold">
                SAVE {formatINR(savings)}
              </span>
            )}
          </div>

          {combo.description && (
            <p className="text-[#555] leading-relaxed text-sm sm:text-[15px] mb-6">
              {combo.description}
            </p>
          )}

          {/* Included Products List */}
          <div className="rounded-2xl bg-white border border-[#e5e5e0] p-5 mb-6">
            <h2 className="font-mono text-xs font-bold uppercase tracking-wider text-[#112340] mb-3.5 pb-2.5 border-b border-[#ecece6]">
              Included in this 3-Pair Pack ({includedProducts.length})
            </h2>
            <div className="space-y-3">
              {includedProducts.map((item, idx) => (
                <Link
                  key={item.id}
                  to={`/product/${item.id}`}
                  className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-[#f7f7f4] hover:bg-[#eef7f6] border border-transparent hover:border-[#068F8F]/40 transition-all no-underline"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-6 h-6 rounded-full bg-[#041a20] text-white font-mono text-[10px] font-bold flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-11 h-11 rounded-lg bg-white p-1 object-contain border border-[#e5e5e0] shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-[#112340] truncate">{item.name}</div>
                      <div className="text-[11px] font-mono text-gray-500 truncate">
                        {item.category || 'BLCK'} · {item.productCode}
                      </div>
                      <div className="text-[11px] font-mono text-gray-400 mt-0.5">
                        Individual Price: {formatINR(item.price)}
                      </div>
                    </div>
                  </div>
                  <span className="text-xs font-mono font-bold text-[#068F8F] shrink-0 flex items-center gap-1">
                    View <ArrowRight size={13} />
                  </span>
                </Link>
              ))}
            </div>
          </div>

          {/* Qty + Add to Bag + Wishlist */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="inline-flex items-center justify-between border border-[#d6d6d0] rounded-xl h-[52px] bg-white px-1">
              <button
                type="button"
                onClick={() => setQty(Math.max(1, qty - 1))}
                className="w-11 h-full grid place-items-center text-[#112340] hover:text-[#068F8F] cursor-pointer"
                aria-label="Decrease quantity"
              >
                <Minus size={15} />
              </button>
              <span className="min-w-[32px] text-center text-sm font-mono font-bold text-[#112340]">
                {qty}
              </span>
              <button
                type="button"
                onClick={() => setQty((prev) => prev + 1)}
                className="w-11 h-full grid place-items-center text-[#112340] hover:text-[#068F8F] cursor-pointer"
                aria-label="Increase quantity"
              >
                <Plus size={15} />
              </button>
            </div>

            <button
              type="button"
              onClick={() => addItem(comboCartPayload, 'One Size', qty)}
              className="w-full sm:w-auto sm:flex-1 min-h-[52px] h-[52px] shrink-0 px-6 rounded-xl bg-[#041a20] hover:bg-[#068F8F] text-white font-mono text-xs sm:text-sm font-bold tracking-[0.08em] uppercase inline-flex items-center justify-center gap-2.5 transition-all shadow-sm hover:shadow-md cursor-pointer"
            >
              <ShoppingBag size={16} strokeWidth={2.2} />
              <span>ADD 3-PAIR COMBO — {formatINR(qty * price)}</span>
              <ArrowRight size={16} />
            </button>

            <button
              type="button"
              onClick={() => toggleWishlist(comboCartPayload, 'combo')}
              aria-label="Toggle wishlist"
              className={`h-[52px] w-[52px] rounded-xl border flex items-center justify-center transition-all cursor-pointer shrink-0 ${
                isWishlisted(combo._id)
                  ? 'bg-[#068F8F] border-[#068F8F] text-white shadow-sm'
                  : 'bg-white border-[#d6d6d0] text-[#112340] hover:border-[#068F8F] hover:text-[#068F8F]'
              }`}
            >
              <Bookmark
                size={18}
                strokeWidth={2.2}
                fill={isWishlisted(combo._id) ? 'currentColor' : 'none'}
              />
            </button>
          </div>

          {allowCustomSelection && (
            <button
              type="button"
              onClick={() => setIsCustomModalOpen(true)}
              className="mt-3 w-full h-[48px] px-5 rounded-xl border-2 border-[#068F8F] bg-[#068F8F]/[0.06] hover:bg-[#068F8F] text-[#068F8F] hover:text-white font-mono text-xs font-bold uppercase tracking-[0.08em] inline-flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <SlidersHorizontal size={15} />
              <span>
                Customize Your 3 Pairs ({categoryName || 'Same Collection'})
              </span>
            </button>
          )}

          <PincodeChecker />
        </div>
      </div>

      <ComboCustomBuilderModal
        isOpen={isCustomModalOpen}
        combo={comboBuilderData}
        onClose={() => setIsCustomModalOpen(false)}
        onAddCustomCombo={(payload) => addItem(payload, 'One Size', qty)}
      />
    </section>
  );
}
