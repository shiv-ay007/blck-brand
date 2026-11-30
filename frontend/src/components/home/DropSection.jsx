import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, Check, ShoppingCart, Sparkles, Truck, Package, ShieldCheck } from 'lucide-react';
import { useCart } from '../../context/CartContext.jsx';
import toast from 'react-hot-toast';

export const trioCombos = [
  {
    id: 'combo-pair-01',
    pairBadge: 'PAIR 01',
    pairNumber: '01',
    name: 'Heritage Graphic Trio',
    collectionName: 'Arts of Product',
    categoryName: 'Graphic Crew Socks',
    tagline: 'Collegiate varsity & street-culture motifs',
    tag: 'Bestseller Combo',
    price: 1999,
    compareAt: 2397,
    savings: 398,
    features: ['Combed Cotton', 'Seamless Toe', 'Magnetic Box'],
    socks: [
      {
        id: 'blk-cr-001',
        name: 'Padres Crew',
        shortName: 'Padres',
        color: 'Ivory / Navy',
        image: '/assets/products/crew-padres.webp',
        slug: 'padres-crew-socks',
      },
      {
        id: 'blk-cr-002',
        name: 'Wisco Crew',
        shortName: 'Wisco',
        color: 'Vintage Cream',
        image: '/assets/products/crew-wisco.webp',
        slug: 'wisco-crew-socks',
      },
      {
        id: 'blk-cr-003',
        name: 'Tejas Crew',
        shortName: 'Tejas',
        color: 'Crimson Red',
        image: '/assets/products/crew-tejas.webp',
        slug: 'tejas-crew-socks',
      },
    ],
  },
  {
    id: 'combo-pair-02',
    pairBadge: 'PAIR 02',
    pairNumber: '02',
    name: 'Color Theory Trio',
    collectionName: 'Color Theory',
    categoryName: 'Solid Crew Socks',
    tagline: 'High-density combed cotton in vibrant monochrome hues',
    tag: 'Popular Combo',
    price: 1999,
    compareAt: 2397,
    savings: 398,
    features: ['Signature Solids', 'Arch Compression', 'Magnetic Box'],
    socks: [
      {
        id: 'blk-sl-003',
        name: 'Tropical Teal',
        shortName: 'Teal',
        color: 'Signature Teal',
        image: '/assets/products/solid-tropical-teal.jpeg',
        slug: 'tropical-teal-crew-socks',
      },
      {
        id: 'blk-sl-004',
        name: 'Electric Orange',
        shortName: 'Orange',
        color: 'Vibrant Orange',
        image: '/assets/products/solid-electric-orange.jpeg',
        slug: 'electric-orange-crew-socks',
      },
      {
        id: 'blk-sl-002',
        name: 'Hot Pink',
        shortName: 'Hot Pink',
        color: 'Electric Pink',
        image: '/assets/products/solid-hot-pink.jpeg',
        slug: 'hot-pink-crew-socks',
      },
    ],
  },
  {
    id: 'combo-pair-03',
    pairBadge: 'PAIR 03',
    pairNumber: '03',
    name: 'Statement Icon Trio',
    collectionName: 'Arts of Product',
    categoryName: 'Limited Edition Crew',
    tagline: 'Architectural knit & high-contrast street art editions',
    tag: 'Limited Capsule',
    price: 1999,
    compareAt: 2397,
    savings: 398,
    features: ['Jacquard Knit', '100-Wash Elastic', 'Magnetic Box'],
    socks: [
      {
        id: 'blk-cr-004',
        name: 'Wolverine Edition',
        shortName: 'Wolverine',
        color: 'Electric Yellow',
        image: '/assets/products/crew-wolverine.webp',
        slug: 'wolverine-edition-socks',
      },
      {
        id: 'blk-cr-005',
        name: 'Pirates Edition',
        shortName: 'Pirates',
        color: 'Carbon Black',
        image: '/assets/products/crew-pirates.webp',
        slug: 'pirates-edition-socks',
      },
      {
        id: 'blk-cr-006',
        name: 'Green Monster',
        shortName: 'Monster',
        color: 'Signature Teal',
        image: '/assets/products/crew-green-monster.webp',
        slug: 'green-monster-socks',
      },
    ],
  },
];

export default function DropSection() {
  const { addItems } = useCart();
  const [addedComboId, setAddedComboId] = useState(null);
  const [bookmarkedCombos, setBookmarkedCombos] = useState({});

  const handleAddCombo = (combo, e) => {
    e.preventDefault();
    e.stopPropagation();

    // Add all 3 socks from this combo to the cart
    const itemsToAdd = combo.socks.map((s) => ({
      id: s.id,
      size: 'One Size',
      qty: 1,
    }));

    addItems(itemsToAdd, `${combo.name} (3 Socks Combo) added to bag!`);
    setAddedComboId(combo.id);
    setTimeout(() => setAddedComboId(null), 2500);
  };

  const handleToggleBookmark = (comboId, e) => {
    e.preventDefault();
    e.stopPropagation();
    setBookmarkedCombos((prev) => {
      const next = !prev[comboId];
      toast.success(next ? 'Saved Combo to wishlist' : 'Removed from wishlist', {
        duration: 1800,
      });
      return { ...prev, [comboId]: next };
    });
  };

  return (
    <section
      className="relative w-full pb-16 sm:pb-20 md:pb-24 bg-[#7CC5BE] text-[#04161d] font-sans overflow-hidden"
      id="signature-trio"
    >
      <div className="w-full max-w-[1720px] mx-auto px-4 sm:px-6 md:px-8 relative z-10">
        
        {/* Section Header matching CollectionsSection */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 sm:pb-8 border-b border-[#04161d]/15 mb-8 sm:mb-12">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#04161d]/80 mb-2.5">
              <Sparkles size={13} className="text-[#04161d]" />
              04 // Signature 3-Pair Combos · Daily Rotation Packs
            </div>
            <h2 className="text-3xl sm:text-5xl md:text-6xl font-black uppercase tracking-tight text-[#04161d] m-0 font-serif">
              THE 3-PAIR COMBOS
            </h2>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <p className="text-[#04161d]/85 text-xs sm:text-sm font-sans max-w-md m-0 leading-relaxed font-medium">
              Curated 3-sock combos engineered for rotation. Buy any trio pack at a flat rate of ₹1,999 and save ₹398.
            </p>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#04161d] text-white text-[11px] font-sans font-black uppercase tracking-wider shadow-xs self-start sm:self-auto whitespace-nowrap">
              FLAT ₹1,999 / COMBO
            </span>
          </div>
        </div>

        {/* 3 Combo Cards Grid (Cards sit directly on #7CC5BE page background) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7 md:gap-8">
          {trioCombos.map((combo) => {
            const isAdded = addedComboId === combo.id;
            const isBookmarked = !!bookmarkedCombos[combo.id];

            return (
              <div
                key={combo.id}
                className="group relative rounded-3xl bg-white border border-[#04161d]/15 hover:border-[#04161d] p-5 sm:p-6 transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl flex flex-col justify-between"
              >
                {/* Top Badges & Wishlist Bookmark */}
                <div className="flex items-center justify-between gap-2 mb-4">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#04161d] text-white font-sans font-black text-[10px] tracking-wider uppercase">
                      {combo.pairBadge}
                    </span>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#7CC5BE]/25 text-[#068F8F] font-sans font-bold text-[10px] tracking-wide uppercase border border-[#7CC5BE]/40">
                      3-Pack Combo
                    </span>
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-600 font-sans font-bold text-[10px] tracking-wide border border-emerald-200">
                      Save ₹{combo.savings}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => handleToggleBookmark(combo.id, e)}
                    className={`w-8 h-8 rounded-full border flex items-center justify-center transition-all cursor-pointer ${
                      isBookmarked
                        ? 'border-[#068F8F] bg-[#068F8F] text-white'
                        : 'border-gray-200 hover:border-black text-gray-500 hover:text-black bg-white shadow-2xs'
                    }`}
                    aria-label={isBookmarked ? 'Remove from wishlist' : 'Save to wishlist'}
                  >
                    <Bookmark size={14} fill={isBookmarked ? 'currentColor' : 'none'} strokeWidth={2.2} />
                  </button>
                </div>

                {/* 3-Socks Showcase Container (All 3 socks clearly displayed side by side) */}
                <div className="relative aspect-[16/11] sm:aspect-[4/3] w-full rounded-2xl bg-gradient-to-b from-[#f8fafc] to-[#f1f5f9] border border-gray-100 p-3 sm:p-4 flex items-center justify-center overflow-hidden mb-4">
                  <div className="grid grid-cols-3 gap-1.5 sm:gap-2.5 w-full h-full items-end pb-1">
                    {combo.socks.map((sock, sIdx) => (
                      <Link
                        key={sock.id}
                        to={`/product/${sock.slug}`}
                        className="relative flex flex-col items-center justify-end h-full group/sock no-underline"
                        title={`View ${sock.name}`}
                      >
                        {/* Sock Image with staggered hover lift */}
                        <div className="relative w-full h-[135px] sm:h-[155px] md:h-[170px] flex items-center justify-center p-1">
                          <img
                            src={sock.image}
                            alt={sock.name}
                            loading="lazy"
                            className="max-h-full max-w-full object-contain drop-shadow-md group-hover:scale-110 transition-transform duration-500 ease-out"
                          />
                        </div>

                        {/* Sock Micro Label Pill */}
                        <span className="text-[10px] sm:text-[11px] font-sans font-semibold text-gray-700 bg-white/95 border border-gray-200/80 px-2 py-0.5 rounded-full shadow-2xs truncate max-w-full text-center mt-1 group-hover/sock:border-[#068F8F] group-hover/sock:text-[#068F8F] transition-colors">
                          {sock.shortName}
                        </span>
                      </Link>
                    ))}
                  </div>

                  {/* Corner Watermark */}
                  <span className="absolute top-2.5 right-2.5 text-[9px] font-mono font-bold tracking-widest uppercase text-gray-400 bg-white/80 px-2 py-0.5 rounded-md border border-gray-100">
                    3 In Box
                  </span>
                </div>

                {/* Combo Info */}
                <div className="flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-1.5 text-xs text-gray-500 font-sans">
                      <span className="font-semibold text-[#068F8F]">{combo.collectionName}</span>
                      <span>•</span>
                      <span>3-Pair Set</span>
                    </div>

                    <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-[#112340] font-serif mt-1 mb-1">
                      {combo.name}
                    </h3>

                    <p className="text-xs text-gray-600 line-clamp-1 mb-3">
                      Includes: <span className="font-medium text-gray-900">{combo.socks.map((s) => s.name).join(' + ')}</span>
                    </p>

                    {/* Features Chips */}
                    <div className="flex flex-wrap items-center gap-1.5 mb-5">
                      {combo.features.map((feat) => (
                        <span
                          key={feat}
                          className="text-[10px] font-sans font-medium text-gray-600 bg-gray-100 px-2.5 py-0.5 rounded-md"
                        >
                          {feat}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Pricing & Add All 3 to Cart CTA */}
                  <div className="pt-4 border-t border-gray-100">
                    <div className="flex items-baseline justify-between mb-3.5">
                      <div className="flex items-baseline gap-2">
                        <span className="text-2xl sm:text-3xl font-black text-[#0f172a] font-sans">
                          ₹{combo.price}
                        </span>
                        <span className="text-xs sm:text-sm text-gray-400 line-through font-sans">
                          ₹{combo.compareAt}
                        </span>
                      </div>
                      <span className="text-[11px] font-bold text-emerald-600 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md">
                        Save ₹{combo.savings}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => handleAddCombo(combo, e)}
                      className={`w-full py-3.5 px-4 rounded-xl font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-md active:scale-98 cursor-pointer ${
                        isAdded
                          ? 'bg-emerald-600 text-white'
                          : 'bg-[#0f172a] hover:bg-[#068F8F] text-white hover:shadow-lg'
                      }`}
                    >
                      {isAdded ? (
                        <>
                          <Check size={16} strokeWidth={2.5} />
                          <span>All 3 Added to Bag!</span>
                        </>
                      ) : (
                        <>
                          <ShoppingCart size={15} strokeWidth={2.2} />
                          <span>Add All 3 Pairs • ₹{combo.price}</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

              </div>
            );
          })}
        </div>

        {/* Bottom Trust Badges */}
        <div className="mt-8 pt-6 border-t border-[#04161d]/15 flex flex-wrap items-center justify-center gap-6 sm:gap-10 text-xs font-medium text-[#04161d]/80">
          <span className="inline-flex items-center gap-1.5">
            <Truck size={14} className="text-[#04161d]" />
            Free Express Shipping on All Combos
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Package size={14} className="text-[#04161d]" />
            Custom BLCK Magnetic Gift Box Included
          </span>
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck size={14} className="text-[#04161d]" />
            100% Combed Cotton Guarantee
          </span>
        </div>

      </div>
    </section>
  );
}
