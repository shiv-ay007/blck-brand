import { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowUpRight, Bookmark, Check, Layers, Loader2, ShoppingCart, SlidersHorizontal, Sparkles } from 'lucide-react';
import { useCart } from '../../context/CartContext.jsx';
import { useWishlist } from '../../context/WishlistContext.jsx';
// import { trioCombos, bundleCombos } from '../../data/products.js';
import {
  useGetActiveComboPairsQuery,
  useGetActiveBundleCombosQuery,
} from '../../store/api/catalogApi.js';
import { normalizeProduct } from '../../utils/normalizeProduct.js';
import { formatINR } from '../../utils/currency.js';
import { resolveComboCategoryInfo } from '../../utils/comboCustomPicker.js';
import ComboCustomBuilderModal from './ComboCustomBuilderModal.jsx';

// export { trioCombos, bundleCombos };

function normalizeComboItem(raw, isBundle = false) {
  if (!raw) return null;
  const socks = (raw.products || [])
    .map(normalizeProduct)
    .filter(Boolean)
    .map((p) => ({
      ...p,
      shortName: p.name.split(' ').slice(0, 2).join(' '),
    }));

  const price = Number(raw.salePrice ?? 0);
  const compareAt = Number(raw.comparePrice ?? 0);
  const savings = Math.max(0, compareAt - price);
  const pairCount = socks.length;

  const detailPath = isBundle ? `/bundle-combo/${raw._id}` : `/combo-pair/${raw._id}`;
  const { categoryId, categoryName } = resolveComboCategoryInfo(
    { detailPath, collectionName: socks[0]?.category || '' },
    raw
  );

  return {
    id: raw._id,
    _id: raw._id,
    name: raw.name,
    subtitle: raw.subtitle || '',
    description: raw.description || '',
    socks,
    price,
    compareAt,
    savings,
    pairBadge: isBundle ? 'BUNDLE PACK' : '3-PAIR COMBO',
    packLabel: `${pairCount}-Pack Combo`,
    boxLabel: `${pairCount} In Box`,
    setSubtitle: raw.subtitle || `${pairCount}-Pair Set`,
    collectionName: categoryName || socks[0]?.category || (isBundle ? 'Collector Bundle' : 'Signature Trio'),
    categoryId,
    categoryName: categoryName || socks[0]?.category || '',
    allowCustomSelection: isBundle ? false : raw.allowCustomSelection !== false,
    detailPath,
    gridColsClass: pairCount <= 4 ? 'grid-cols-2' : pairCount <= 6 ? 'grid-cols-3' : 'grid-cols-4',
    image: socks[0]?.image || '/assets/blck-monogram.png',
  };
}

function ComboCard({
  combo,
  isBundle = false,
  isAdded,
  isBookmarked,
  onAdd,
  onCustomize,
  onToggleBookmark,
}) {
  const navigate = useNavigate();
  const pairCount = combo.socks.length;

  return (
    <div
      onClick={(e) => (isBundle ? navigate(combo.detailPath) : onAdd(combo, e))}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          if (isBundle) {
            navigate(combo.detailPath);
          } else {
            onAdd(combo, e);
          }
        }
      }}
      className={`group relative rounded-3xl bg-white border p-5 sm:p-6 transition-all duration-300 ease-out hover:-translate-y-2 hover:shadow-2xl active:scale-[0.985] flex flex-col justify-between cursor-pointer select-none ${
        !isBundle && isAdded
          ? 'border-emerald-500 ring-2 ring-emerald-500/25 shadow-xl'
          : 'border-[#04161d]/15 hover:border-[#04161d]'
      }`}
    >
      {/* Top Badges & Wishlist Bookmark */}
      <div className="flex items-center justify-between gap-2 mb-4">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#04161d] text-white font-sans font-black text-[10px] tracking-wider uppercase">
            {combo.pairBadge}
          </span>
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#7CC5BE]/25 text-[#068F8F] font-sans font-bold text-[10px] tracking-wide uppercase border border-[#7CC5BE]/40">
            {combo.packLabel}
          </span>
          {combo.savings > 0 && (
            <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-600 font-sans font-bold text-[10px] tracking-wide border border-emerald-200">
              Save {formatINR(combo.savings)}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={(e) => onToggleBookmark(combo, e)}
          className={`w-8 h-8 rounded-full border flex items-center justify-center transition-all cursor-pointer shrink-0 ${isBookmarked
              ? 'border-[#068F8F] bg-[#068F8F] text-white'
              : 'border-gray-200 hover:border-black text-gray-500 hover:text-black bg-white shadow-2xs'
            }`}
          aria-label={isBookmarked ? 'Remove from wishlist' : 'Save to wishlist'}
        >
          <Bookmark size={14} fill={isBookmarked ? 'currentColor' : 'none'} strokeWidth={2.2} />
        </button>
      </div>

      {/* Combo Text Info (Above Images Showcase) */}
      <div className="mb-3.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-xs text-gray-500 font-sans truncate">
            <span className="font-semibold text-[#068F8F]">{combo.collectionName}</span>
            <span>•</span>
            <span className="truncate">{combo.setSubtitle}</span>
          </div>
          <Link
            to={combo.detailPath}
            onClick={(e) => e.stopPropagation()}
            className="inline-flex items-center gap-1 text-[11px] font-mono font-bold uppercase tracking-wider text-[#068F8F] hover:text-[#04161d] shrink-0 no-underline"
          >
            <span>View</span>
            <ArrowUpRight size={13} />
          </Link>
        </div>

        <Link
          to={combo.detailPath}
          onClick={(e) => e.stopPropagation()}
          className="no-underline"
        >
          <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-[#112340] hover:text-[#068F8F] transition-colors font-serif mt-1 mb-1">
            {combo.name}
          </h3>
        </Link>

        <p className="text-xs text-gray-600 line-clamp-1 mb-0">
          Includes:{' '}
          <span className="font-medium text-gray-900">
            {combo.socks.map((s) => s.name).join(' + ')}
          </span>
        </p>
      </div>

      {/* Socks Showcase Container */}
      <div className="relative w-full rounded-2xl bg-gradient-to-b from-[#f8fafc] to-[#f1f5f9] border border-gray-100 p-3 pt-8 sm:p-3.5 sm:pt-8 flex items-center justify-center overflow-hidden mb-4">
        {isBundle ? (
          <div
            className={`grid ${combo.gridColsClass} grid-rows-2 gap-1.5 sm:gap-2 w-full`}
          >
            {combo.socks.map((sock) => (
              <div
                key={sock.id}
                className="group/sock relative aspect-square flex items-center justify-center rounded-xl bg-white border border-gray-200/70 p-1 shadow-2xs transition-all duration-300 overflow-hidden"
                title={sock.name}
              >
                <img
                  src={sock.image}
                  alt={sock.name}
                  loading="lazy"
                  className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300 ease-out"
                />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-2 sm:gap-2.5 w-full items-stretch">
            {combo.socks.map((sock) => (
              <div
                key={sock.id}
                className="relative flex flex-col items-center gap-1.5 group/sock"
                title={sock.name}
              >
                <div className="relative w-full aspect-[4/4.4] rounded-xl bg-white border border-gray-200/70 p-1.5 flex items-center justify-center overflow-hidden">
                  <img
                    src={sock.image}
                    alt={sock.name}
                    loading="lazy"
                    className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500 ease-out"
                  />
                </div>

                <span className="text-[10px] sm:text-[11px] font-sans font-semibold text-gray-700 bg-white/95 border border-gray-200/80 px-2 py-0.5 rounded-full shadow-2xs truncate max-w-full text-center shrink-0">
                  {sock.shortName}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* Corner Watermark */}
        <span className="absolute top-2 right-2.5 text-[9px] font-mono font-bold tracking-widest uppercase text-gray-500 bg-white/90 px-2 py-0.5 rounded-md border border-gray-200/80 shadow-2xs">
          {combo.boxLabel}
        </span>
      </div>

      {/* Pricing & Add All CTA */}
      <div className="mt-auto pt-4 border-t border-gray-100">
        <div className="flex items-baseline justify-between mb-3.5">
          <div className="flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-black text-[#0f172a] font-sans">
              {formatINR(combo.price)}
            </span>
            {combo.compareAt > combo.price && (
              <span className="text-xs sm:text-sm text-gray-400 line-through font-sans">
                {formatINR(combo.compareAt)}
              </span>
            )}
          </div>
          {combo.savings > 0 && (
            <span className="text-[11px] font-bold text-emerald-600 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md">
              Save {formatINR(combo.savings)}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={(e) => onAdd(combo, e)}
            className={`flex-1 py-3.5 px-4 rounded-xl font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-md active:scale-98 cursor-pointer ${isAdded
                ? 'bg-emerald-600 text-white'
                : 'bg-[#0f172a] hover:bg-[#068F8F] text-white hover:shadow-lg'
              }`}
          >
            {isAdded ? (
              <>
                <Check size={16} strokeWidth={2.5} />
                <span>Added to Bag!</span>
              </>
            ) : (
              <>
                <ShoppingCart size={15} strokeWidth={2.2} />
                <span>
                  Add {pairCount} Pairs • {formatINR(combo.price)}
                </span>
              </>
            )}
          </button>

          {!isBundle && combo.allowCustomSelection ? (
            <button
              type="button"
              onClick={(e) => onCustomize?.(combo, e)}
              className="py-3.5 px-3.5 rounded-xl border border-[#068F8F]/40 bg-[#068F8F]/[0.06] hover:bg-[#068F8F] text-[#068F8F] hover:text-white font-mono text-[11px] font-bold uppercase tracking-wider transition-all shrink-0 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <SlidersHorizontal size={13} />
              <span>Customize</span>
            </button>
          ) : (
            <Link
              to={combo.detailPath}
              onClick={(e) => e.stopPropagation()}
              className="py-3.5 px-3.5 rounded-xl border border-gray-200 hover:border-[#04161d] text-[#112340] hover:bg-gray-50 font-mono text-[11px] font-bold uppercase tracking-wider transition-all no-underline shrink-0"
            >
              Details
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

export default function DropSection() {
  const { addItem } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const [addedComboId, setAddedComboId] = useState(null);
  const [customizingCombo, setCustomizingCombo] = useState(null);

  const { data: comboPairsRes, isLoading: loadingPairs } = useGetActiveComboPairsQuery();
  const { data: bundleCombosRes, isLoading: loadingBundles } = useGetActiveBundleCombosQuery();

  const trioCombos = useMemo(
    () => (comboPairsRes?.data || []).map((c) => normalizeComboItem(c, false)).filter(Boolean),
    [comboPairsRes]
  );

  const bundleCombos = useMemo(
    () => (bundleCombosRes?.data || []).map((b) => normalizeComboItem(b, true)).filter(Boolean),
    [bundleCombosRes]
  );

  const handleAddCombo = (combo, e) => {
    e.preventDefault();
    e.stopPropagation();

    addItem(
      {
        id: combo.id,
        _id: combo.id,
        name: combo.name,
        image: combo.image,
        samplePrice: combo.price,
        price: combo.price,
        category: combo.pairBadge,
        detailPath: combo.detailPath,
        ...(combo.pairBadge === '3-PAIR COMBO' && Array.isArray(combo.socks)
          ? {
              selectedSocks: combo.socks.slice(0, 3).map((s) => ({
                id: s.id,
                name: s.name,
                image: s.image,
              })),
            }
          : {}),
      },
      'One Size',
      1
    );
    setAddedComboId(combo.id);
    setTimeout(() => setAddedComboId(null), 2200);
  };

  const handleOpenCustomize = (combo, e) => {
    e.preventDefault();
    e.stopPropagation();
    setCustomizingCombo(combo);
  };

  const handleAddCustomCombo = (payload) => {
    addItem(payload, 'One Size', 1);
    setAddedComboId(payload.id);
    setTimeout(() => setAddedComboId(null), 2200);
  };

  const handleToggleBookmark = (combo, e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(combo, 'combo');
  };

  return (
    <section
      className="relative w-full pt-14 sm:pt-18 md:pt-22 pb-16 sm:pb-20 md:pb-24 bg-[#7CC5BE] text-[#04161d] font-sans border-t border-black/10 overflow-hidden"
      id="signature-trio"
    >
      <div className="w-full max-w-[1720px] mx-auto px-4 sm:px-6 md:px-8 relative z-10">
        {/* 01 // Signature 3-Pair Combos Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 sm:pb-8 border-b border-[#04161d]/15 mb-8 sm:mb-12">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#04161d]/80 mb-2.5">
              <Sparkles size={13} className="text-[#04161d]" />
              01 // Signature 3-Pair Combos · Daily Rotation Packs
            </div>
            <h2 className="text-3xl sm:text-5xl md:text-6xl font-black uppercase tracking-tight text-[#04161d] m-0 font-serif">
              THE 3-PAIR COMBOS
            </h2>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <p className="text-[#04161d] text-sm sm:text-base md:text-[17px] font-['Outfit',sans-serif] max-w-lg m-0 leading-relaxed font-semibold tracking-[-0.01em]">
              Curated 3-sock combos engineered for rotation.
            </p>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#04161d] text-white text-[11px] font-sans font-black uppercase tracking-wider shadow-xs self-start sm:self-auto whitespace-nowrap">
              {trioCombos.length} ACTIVE COMBOS
            </span>
          </div>
        </div>

        {/* 3-Pair Combo Cards Grid */}
        {loadingPairs ? (
          <div className="py-14 flex items-center justify-center gap-2 text-xs font-mono uppercase tracking-widest text-[#04161d]/70">
            <Loader2 size={18} className="animate-spin" />
            <span>Loading 3-pair combos...</span>
          </div>
        ) : trioCombos.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7 md:gap-8">
            {trioCombos.map((combo) => (
              <ComboCard
                key={combo.id}
                combo={combo}
                isAdded={addedComboId === combo.id}
                isBookmarked={isWishlisted(combo.id)}
                onAdd={handleAddCombo}
                onCustomize={handleOpenCustomize}
                onToggleBookmark={handleToggleBookmark}
              />
            ))}
          </div>
        ) : (
          <div className="py-12 text-center font-mono text-xs text-[#04161d]/70">
            No active 3-pair combos available right now.
          </div>
        )}

        {/* 02 // Full-Category Bundle Combo Section */}
        <div
          id="bundle-combo"
          className="mt-16 sm:mt-20 pt-14 sm:pt-16 border-t border-[#04161d]/15"
        >
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 sm:pb-8 border-b border-[#04161d]/15 mb-8 sm:mb-12">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#04161d]/80 mb-2.5">
                <Layers size={13} className="text-[#04161d]" />
                02 // Full-Category Collector Packs · Complete Rotation
              </div>
              <h2 className="text-3xl sm:text-5xl md:text-6xl font-black uppercase tracking-tight text-[#04161d] m-0 font-serif">
                BUNDLE COMBO
              </h2>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              <p className="text-[#04161d] text-sm sm:text-base md:text-[17px] font-['Outfit',sans-serif] max-w-lg m-0 leading-relaxed font-semibold tracking-[-0.01em]">
                Collector bundles curated from our best-selling drops.
              </p>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#04161d] text-white text-[11px] font-sans font-black uppercase tracking-wider shadow-xs self-start sm:self-auto whitespace-nowrap">
                {bundleCombos.length} ACTIVE BUNDLES
              </span>
            </div>
          </div>

          {loadingBundles ? (
            <div className="py-14 flex items-center justify-center gap-2 text-xs font-mono uppercase tracking-widest text-[#04161d]/70">
              <Loader2 size={18} className="animate-spin" />
              <span>Loading bundle combos...</span>
            </div>
          ) : bundleCombos.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7 md:gap-8">
              {bundleCombos.map((bundle) => (
                <ComboCard
                  key={bundle.id}
                  combo={bundle}
                  isBundle
                  isAdded={addedComboId === bundle.id}
                  isBookmarked={isWishlisted(bundle.id)}
                  onAdd={handleAddCombo}
                  onToggleBookmark={handleToggleBookmark}
                />
              ))}
            </div>
          ) : (
            <div className="py-12 text-center font-mono text-xs text-[#04161d]/70">
              No active bundle combos available right now.
            </div>
          )}
        </div>
      </div>

      <ComboCustomBuilderModal
        isOpen={Boolean(customizingCombo)}
        combo={customizingCombo}
        onClose={() => setCustomizingCombo(null)}
        onAddCustomCombo={handleAddCustomCombo}
      />
    </section>
  );
}
