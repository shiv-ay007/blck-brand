import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import { ArrowUpRight, Loader2, Search, SlidersHorizontal, X } from 'lucide-react';
import ProductCard from '../common/ProductCard.jsx';
import { useGetCategoriesWithProductsQuery } from '../../store/api/catalogApi.js';
import { normalizeProduct } from '../../utils/normalizeProduct.js';

const LEGACY_CAT_PATTERNS = {
  'arts-of-product': /art\s*of\s*sock/i,
  '6b18539c562122c207748843': /art\s*of\s*sock/i,
  'color-theory': /colou?r\s*theory/i,
  '6b18536a562122c207748842': /colou?r\s*theory/i,
  'bamboo-collection': /bamboo/i,
  '6b18534a562122c207748841': /bamboo/i,
};

function matchesSelectedCategory(col, selectedCategory) {
  if (!selectedCategory || selectedCategory === 'all') return true;
  if (col.id === selectedCategory) return true;
  const legacyPattern = LEGACY_CAT_PATTERNS[selectedCategory];
  return legacyPattern ? legacyPattern.test(col.name || '') : false;
}

export default function ShopCatalogSection() {
  const [params, setParams] = useSearchParams();
  const location = useLocation();
  const resultsRef = useRef(null);
  const [sortBy, setSortBy] = useState('featured');

  const query = params.get('q') || '';
  const selectedCategory = params.get('cat') || 'all';

  const { data: categoriesRes, isLoading, isError, refetch } = useGetCategoriesWithProductsQuery();

  const categories = useMemo(
    () =>
      (categoriesRes?.data || []).map((col) => {
        const items = (col.products || []).map(normalizeProduct).filter(Boolean);
        return {
          id: col._id,
          name: col.name,
          categoryName: col.categoryName || col.name,
          tagline: col.description || 'Signature BLCK capsule drop',
          count: items.length,
          items,
        };
      }),
    [categoriesRes]
  );

  const totalCatalogCount = useMemo(
    () => categories.reduce((sum, col) => sum + col.count, 0),
    [categories]
  );

  // Jump directly to the socks grid when arriving with a category/search filter
  useEffect(() => {
    const hasFilter = Boolean(params.get('cat') || params.get('q'));
    if (!hasFilter && !location.state?.scrollToResults) return;

    const timer = setTimeout(() => {
      if (!resultsRef.current) return;
      const top = resultsRef.current.getBoundingClientRect().top + window.scrollY - 98;
      window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
    }, 90);

    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.key]);

  const setSearchQuery = (value) => {
    const next = new URLSearchParams(params);
    if (value) {
      next.set('q', value);
    } else {
      next.delete('q');
    }
    setParams(next, { replace: true });
  };

  const setSelectedCategory = (catId) => {
    const next = new URLSearchParams(params);
    if (catId && catId !== 'all') {
      next.set('cat', catId);
    } else {
      next.delete('cat');
    }
    setParams(next, { replace: true });
  };

  // Group filtered & sorted backend products by collection category
  const categorySections = useMemo(() => {
    const normalizedQuery = query.toLowerCase().trim();

    return categories
      .filter((col) => matchesSelectedCategory(col, selectedCategory))
      .map((col) => {
        const originalIndex = categories.findIndex((c) => c.id === col.id);
        const items = col.items
          .filter((product) => {
            if (!normalizedQuery) return true;
            return `${product.name} ${product.subName} ${product.category} ${product.color} ${product.productCode} ${product.tag || ''} ${col.name}`
              .toLowerCase()
              .includes(normalizedQuery);
          })
          .sort((a, b) =>
            sortBy === 'high'
              ? b.samplePrice - a.samplePrice
              : sortBy === 'low'
                ? a.samplePrice - b.samplePrice
                : sortBy === 'name'
                  ? a.name.localeCompare(b.name)
                  : 0
          );

        return {
          ...col,
          displayNumber: `0${originalIndex + 1}`,
          items,
        };
      })
      .filter((section) => section.items.length > 0);
  }, [categories, query, sortBy, selectedCategory]);

  const totalShown = useMemo(
    () => categorySections.reduce((sum, sec) => sum + sec.items.length, 0),
    [categorySections]
  );

  const resetAllFilters = () => {
    setSortBy('featured');
    setParams({}, { replace: true });
  };

  return (
    <section className="bg-[#f7f7f4] text-[#112340]">
      {/* Editorial Shop Hero Banner */}
      <div className="relative w-full min-h-[290px] sm:min-h-[330px] lg:min-h-[370px] flex items-end bg-[#041a20] text-white overflow-hidden">
        <img
          src="/assets/shop-hero-banner.jpg"
          alt="BLCK Streetwear Socks Collection"
          className="absolute inset-0 w-full h-full object-cover object-[center_45%]"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#041a20]/90 via-[#041a20]/35 to-transparent pointer-events-none"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#041a20]/70 via-transparent to-[#041a20]/45 pointer-events-none"
          aria-hidden="true"
        />

        <div className="w-[min(100%-32px,1460px)] sm:w-[min(100%-92px,1460px)] mx-auto relative z-10 pt-24 sm:pt-28 pb-8 sm:pb-10">
          <div className="max-w-xl">
            <h1 className="font-serif text-[clamp(44px,7vw,90px)] leading-[0.88] tracking-[-0.02em] text-white m-0">
              ALL THE<br />
              <em className="text-[#7CC5BE] italic font-medium">GOOD STUFF.</em>
            </h1>
            <p className="max-w-[440px] text-sm sm:text-base leading-[1.65] text-white/90 font-['Outfit',sans-serif] font-semibold mt-4 mb-0">
              Designed for those who move differently. Start with the first release.
            </p>
          </div>
        </div>
      </div>

      {/* Category Filter Pills + Search Bar + Sort Toolbar */}
      <div className="w-[min(100%-24px,1460px)] sm:w-[min(100%-92px,1460px)] mx-auto mt-5 sm:mt-10">
        <div className="bg-white rounded-2xl border border-[#deded8] shadow-xs p-3.5 sm:p-5 flex flex-col gap-3 sm:gap-4">
          {/* Top Row: Live Search Bar + Category Select + Sort */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5 sm:gap-3.5">
            {/* Search Input */}
            <div className="relative flex-1 lg:max-w-xl">
              <Search
                size={16}
                className="absolute left-3.5 sm:left-4 top-1/2 -translate-y-1/2 text-[#068F8F] pointer-events-none"
              />
              <input
                type="text"
                value={query}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search socks by name, color, SKU, or category..."
                aria-label="Search products"
                className="w-full pl-10 sm:pl-11 pr-9 py-2.5 sm:py-3 rounded-xl bg-[#f7f7f4] border border-[#deded8] focus:border-[#068F8F] focus:bg-white text-xs sm:text-sm text-[#112340] placeholder:text-gray-400 outline-none transition-colors"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-gray-200/80 hover:bg-[#041a20] text-gray-600 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                >
                  <X size={13} />
                </button>
              )}
            </div>

            {/* Right Controls: Category Quick Filter Dropdown & Sort By */}
            <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 sm:gap-3">
              <div className="flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-2.5 rounded-xl bg-[#f7f7f4] border border-[#deded8] min-w-0">
                <SlidersHorizontal size={13} className="text-[#068F8F] shrink-0" />
                <label htmlFor="category-select" className="hidden sm:inline text-[10px] font-mono font-bold uppercase tracking-wider text-gray-500 shrink-0">
                  CATEGORY
                </label>
                <select
                  id="category-select"
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="w-full min-w-0 border-0 bg-transparent font-mono font-bold text-[11px] sm:text-xs uppercase text-[#112340] outline-none cursor-pointer pr-1 truncate"
                >
                  <option value="all">All ({totalCatalogCount})</option>
                  {categories.map((col) => (
                    <option key={col.id} value={col.id}>
                      {col.name} ({col.count})
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-2.5 rounded-xl bg-[#f7f7f4] border border-[#deded8] min-w-0">
                <label htmlFor="sort-by" className="text-[10px] font-mono font-bold uppercase tracking-wider text-gray-500 shrink-0">
                  SORT
                </label>
                <select
                  id="sort-by"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="w-full min-w-0 border-0 bg-transparent font-mono font-bold text-[11px] sm:text-xs uppercase text-[#112340] outline-none cursor-pointer pr-1 truncate"
                >
                  <option value="featured">Featured</option>
                  <option value="low">Price: Low to High</option>
                  <option value="high">Price: High to Low</option>
                  <option value="name">Name: A to Z</option>
                </select>
              </div>
            </div>
          </div>

          {/* Bottom Row: Category Pill Tabs + Live Count */}
          <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center justify-between gap-2.5 sm:gap-3 pt-2.5 sm:pt-3 border-t border-[#ecece6]">
            <div className="flex items-center sm:flex-wrap gap-2 overflow-x-auto sm:overflow-visible pb-0.5 sm:pb-0 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              <button
                type="button"
                onClick={() => setSelectedCategory('all')}
                className={`px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-full text-[11px] sm:text-xs font-mono font-bold uppercase tracking-wider transition-all cursor-pointer border whitespace-nowrap shrink-0 ${
                  selectedCategory === 'all'
                    ? 'bg-[#041a20] text-white border-[#041a20] shadow-sm'
                    : 'bg-[#f7f7f4] text-[#112340] border-[#deded8] hover:border-[#068F8F] hover:text-[#068F8F]'
                }`}
              >
                All Categories <span className="opacity-70 ml-1">({totalCatalogCount})</span>
              </button>

              {categories.map((col, idx) => {
                const isActive = matchesSelectedCategory(col, selectedCategory) && selectedCategory !== 'all';
                return (
                  <button
                    key={col.id}
                    type="button"
                    onClick={() => setSelectedCategory(col.id)}
                    className={`px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-full text-[11px] sm:text-xs font-mono font-bold uppercase tracking-wider transition-all cursor-pointer border whitespace-nowrap shrink-0 ${
                      isActive
                        ? 'bg-[#068F8F] text-white border-[#068F8F] shadow-sm'
                        : 'bg-[#f7f7f4] text-[#112340] border-[#deded8] hover:border-[#068F8F] hover:text-[#068F8F]'
                    }`}
                  >
                    <span className="opacity-65 mr-1.5">0{idx + 1}</span>
                    {col.name}
                    <span className="opacity-75 ml-1">({col.count})</span>
                  </button>
                );
              })}
            </div>

            <div className="text-[10.5px] sm:text-[11px] font-mono font-bold uppercase tracking-wider text-gray-500">
              SHOWING <span className="text-[#068F8F]">{totalShown}</span> PRODUCTS
            </div>
          </div>
        </div>
      </div>

      {/* Category-Wise Full Stacked Grids (Live Backend Data) */}
      <div
        ref={resultsRef}
        className="w-[min(100%-32px,1460px)] sm:w-[min(100%-92px,1460px)] mx-auto mt-10 sm:mt-14 space-y-14 sm:space-y-20"
      >
        {isLoading ? (
          <div className="py-20 flex items-center justify-center gap-3 bg-white rounded-2xl border border-[#deded8] text-[#112340]/75 font-mono text-xs uppercase tracking-widest">
            <Loader2 size={18} className="animate-spin text-[#068F8F]" />
            <span>Loading products...</span>
          </div>
        ) : isError ? (
          <div className="py-16 sm:py-20 text-center bg-white rounded-2xl border border-[#deded8]">
            <h2 className="font-serif text-2xl sm:text-3xl text-[#112340] m-0">
              Unable to load products right now.
            </h2>
            <p className="text-gray-500 text-sm mt-2 mb-6">
              Please check your connection and try again.
            </p>
            <button
              type="button"
              onClick={refetch}
              className="min-h-[46px] px-6 rounded-full inline-flex items-center gap-2 font-mono text-xs font-bold tracking-wider uppercase bg-[#041a20] text-white hover:bg-[#068F8F] transition-colors cursor-pointer"
            >
              Retry
            </button>
          </div>
        ) : categorySections.length ? (
          categorySections.map((section) => (
            <div key={section.id} id={section.id} className="scroll-mt-28">
              {/* Category Header */}
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 sm:pb-5 border-b border-[#deded8] mb-6 sm:mb-8">
                <div className="flex items-start sm:items-center gap-3.5 sm:gap-4">
                  <span className="inline-flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#041a20] text-[#7CC5BE] font-mono font-black text-xs shadow-sm flex-shrink-0">
                    {section.displayNumber}
                  </span>
                  <div>
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl font-black uppercase tracking-tight text-[#112340] m-0">
                        {section.name}
                      </h2>
                      <span className="text-[10px] sm:text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-[#7CC5BE]/20 text-[#068F8F] border border-[#068F8F]/25 uppercase">
                        {section.items.length} {section.items.length === 1 ? 'PRODUCT' : 'PRODUCTS'}
                      </span>
                    </div>
                    <p className="text-[#112340]/80 text-sm sm:text-[15px] font-['Outfit',sans-serif] font-semibold mt-1.5 mb-0">
                      <span className="font-bold text-[#112340]">{section.categoryName}</span> — {section.tagline}
                    </p>
                  </div>
                </div>
              </div>

              {/* Clean Full Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5 sm:gap-6">
                {section.items.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </div>
          ))
        ) : (
          <div className="py-16 sm:py-24 text-center bg-white rounded-2xl border border-[#deded8]">
            <h2 className="font-serif text-[clamp(32px,5vw,52px)] m-0 text-[#112340]">
              NOTHING FOUND.
            </h2>
            <p className="text-gray-500 text-sm mt-2 mb-7">
              No products matched your search or selected category.
            </p>
            <button
              type="button"
              onClick={resetAllFilters}
              className="min-h-[50px] px-7 rounded-full border border-transparent inline-flex items-center gap-3 font-serif text-xs font-bold tracking-[0.07em] uppercase whitespace-nowrap bg-[#041a20] text-white hover:bg-[#068F8F] transition-all duration-200 cursor-pointer"
            >
              <span>SHOW ALL PRODUCTS</span>
              <ArrowUpRight size={16} />
            </button>
          </div>
        )}
      </div>

      {/* Shop Footnote */}
      <div className="w-[min(100%-32px,1460px)] sm:w-[min(100%-92px,1460px)] mx-auto pt-8 sm:pt-10 pb-12 sm:pb-14 mt-12 border-t border-[#deded8] flex flex-col sm:flex-row justify-between gap-4 font-serif font-bold text-[10px] sm:text-[11px] tracking-[0.08em] text-[#112340]">
        <p className="m-0">NEW CHAPTERS COMING.</p>
        <span className="text-[#999]">EVERYTHING STARTS SOMEWHERE — BLCK 001</span>
      </div>
    </section>
  );
}
