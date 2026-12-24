import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Loader2,
  Minus,
  Plus,
  ShoppingBag,
} from 'lucide-react';
// import { collections, getProductBySlug, getProductsByCollection } from '../../data/products.js';
import { useGetProductByIdQuery, useGetProductsByCategoryQuery } from '../../store/api/catalogApi.js';
import { normalizeProduct } from '../../utils/normalizeProduct.js';
import { formatINR } from '../../utils/currency.js';
import { useCart } from '../../context/CartContext.jsx';
import { useWishlist } from '../../context/WishlistContext.jsx';
import ProductCard from '../common/ProductCard.jsx';
import PincodeChecker from './PincodeChecker.jsx';
import SeoHead from '../seo/SeoHead.jsx';
import { buildBreadcrumbSchema, buildProductSchema } from '../../utils/seoConfig.js';
import { trackViewContent } from '../../utils/metaPixel.js';

export default function ProductDetailSection() {
  // const { slug } = useParams();
  // const product = getProductBySlug(slug);
  const { id } = useParams();
  const { data: productRes, isLoading, isError } = useGetProductByIdQuery(id, { skip: !id });
  const product = useMemo(() => normalizeProduct(productRes?.data), [productRes?.data]);
  const { data: relatedRes } = useGetProductsByCategoryQuery(product?.categoryId, {
    skip: !product?.categoryId,
  });

  const { addItem } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const [qty, setQty] = useState(1);
  const [activeIndex, setActiveIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState('');
  const [fitOpen, setFitOpen] = useState(false);

  const availableSizes = useMemo(
    () => (Array.isArray(product?.sizes) ? product.sizes.filter(Boolean) : []),
    [product?.sizes]
  );
  const availableSizesKey = availableSizes.join('|');

  useEffect(() => {
    setActiveIndex(0);
    setQty(1);
    setFitOpen(false);
  }, [id]);

  useEffect(() => {
    setSelectedSize(availableSizes[0] || '');
  }, [id, availableSizesKey, availableSizes]);

  useEffect(() => {
    if (!product?.id) return;
    trackViewContent({
      id: product.id,
      name: product.name,
      price: product.price,
      category: product.category || 'Streetwear Socks',
    });
  }, [product?.id]);

  if (isLoading) {
    return (
      <div className="w-[min(100%-32px,1460px)] sm:w-[min(100%-92px,1460px)] mx-auto pt-[140px] pb-[140px] min-h-[65vh] flex flex-col items-center justify-center text-center gap-3">
        <Loader2 size={28} className="animate-spin text-[#068F8F]" />
        <span className="font-mono text-xs uppercase tracking-widest text-[#112340]">
          Loading product details...
        </span>
      </div>
    );
  }

  if (isError || !product) {
    return (
      <div className="w-[min(100%-32px,1460px)] sm:w-[min(100%-92px,1460px)] mx-auto pt-[110px] pb-[120px] min-h-[65vh] flex flex-col items-center justify-center text-center">
        <SeoHead
          title="Product Not Found | BLCK Official"
          description="This BLCK socks product could not be found."
          canonicalPath={`/product/${id}`}
          robots="noindex, nofollow"
        />
        <h1 className="font-serif text-[clamp(44px,7vw,84px)] text-[#112340] tracking-tight mb-6">
          PRODUCT NOT FOUND.
        </h1>
        <Link
          to="/shop"
          className="min-h-[52px] px-7 rounded-full inline-flex items-center gap-3 font-serif text-xs font-bold tracking-[0.07em] uppercase bg-[#041a20] text-white hover:bg-[#068F8F] transition-colors"
        >
          <span>BACK TO SHOP</span>
          <ArrowRight size={17} />
        </Link>
      </div>
    );
  }

  // Build gallery from main image + additional images
  const galleryImages =
    product.gallery && product.gallery.length
      ? product.gallery.map((src, i) =>
          typeof src === 'string'
            ? {
                src,
                alt: `${product.name} — BLCK Streetwear Socks in India view ${i + 1}`,
                isCover: false,
                imgClass: '',
              }
            : src
        )
      : [
          {
            src: product.image,
            alt: `${product.name} — BLCK Streetwear Socks in India front view`,
            isCover: false,
            imgClass: '',
          },
        ];

  const currentMedia = galleryImages[activeIndex] || galleryImages[0];

  const allCategoryProducts = (relatedRes?.data || []).map(normalizeProduct).filter(Boolean);
  const relatedProducts = allCategoryProducts.filter((item) => item.id !== product.id);
  const collectionInfo = product.category ? { name: product.category } : null;

  const isGreenMonster310 = /310|green\s*monster/i.test(`${product.name} ${product.subName || ''}`);
  const stockLabel = Number(product.stock ?? 0) > 0 ? 'In stock' : 'Out of stock';
  const seoTitle = isGreenMonster310
    ? `${product.name} — BLCK Green Monster 310 Socks in India | ₹${product.price}`
    : `${product.name} | Premium Streetwear Socks in India — BLCK`;
  const cleanSummary = String(product.description || product.subName || '')
    .replace(/\s+/g, ' ')
    .trim();
  const seoDescription = isGreenMonster310
    ? `Buy ${product.name} from BLCK's exclusive Green Monster 310 streetwear socks collection in India for ₹${product.price} (${stockLabel}). ${cleanSummary ? `${cleanSummary} ` : ''}Pan-India shipping across Delhi and Metro cities.`
    : `Buy ${product.name} (${product.category || 'BLCK Socks'}) online in India at ₹${product.price} (${stockLabel}). ${cleanSummary ? `${cleanSummary} ` : ''}Comfortable streetwear socks with pan-India delivery.`;

  return (
    <section className="w-[min(100%-32px,1380px)] sm:w-[min(100%-92px,1380px)] mx-auto pt-[102px] sm:pt-[118px] pb-16">
      <SeoHead
        title={seoTitle}
        description={seoDescription.slice(0, 160)}
        canonicalPath={`/product/${id}`}
        ogType="product"
        ogImage={product.image}
        schemas={[
          buildProductSchema({
            name: product.name,
            description: cleanSummary || seoDescription,
            image: product.image,
            images: product.gallery,
            url: `/product/${id}`,
            sku: product.skuCode || product.productCode,
            price: product.price,
            stock: product.stock,
            category: product.category || 'Streetwear Socks',
          }),
          buildBreadcrumbSchema([
            { name: 'Home', url: '/' },
            { name: 'Shop', url: '/shop' },
            ...(product.category
              ? [{ name: product.category, url: `/shop?cat=${product.categoryId}` }]
              : []),
            { name: product.name, url: `/product/${id}` },
          ]),
        ]}
      />
      {/* Minimal Breadcrumbs */}
      <div className="flex items-center gap-3 font-mono font-bold text-[11px] tracking-[0.1em] text-gray-500 pb-6 border-b border-[#deded8] flex-wrap">
        <Link
          to="/shop"
          className="inline-flex items-center gap-1.5 text-[#112340] hover:text-[#068F8F] transition-colors"
        >
          <ArrowLeft size={14} /> SHOP
        </Link>
        <span>/</span>
        <Link
          to={`/shop?cat=${product.categoryId}`}
          className="text-gray-500 hover:text-[#068F8F] transition-colors uppercase"
        >
          {product.category || 'Collection'}
        </Link>
        <span>/</span>
        <span className="text-[#068F8F] uppercase">{product.name}</span>
      </div>

      {/* Main 2-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-start mt-7 sm:mt-9">
        {/* Left Column: Single Clean White Card + 4–5 Angle Thumbnails Below */}
        <div className="lg:col-span-6 lg:sticky lg:top-[110px]">
          <div className="w-full max-w-[520px] mx-auto">
            {/* Single Clean Seamless Product Card (No nested double card, no overlay badges) */}
            <div className="relative aspect-square w-full rounded-2xl bg-white border border-[#e5e5e0] overflow-hidden flex items-center justify-center p-6 sm:p-10">
              <img
                src={currentMedia.src}
                alt={currentMedia.alt}
                className={
                  currentMedia.isCover
                    ? 'w-full h-full object-cover rounded-xl transition-transform duration-500'
                    : `max-h-full max-w-full object-contain transition-transform duration-500 ${currentMedia.imgClass || ''}`
                }
              />
            </div>

            {/* 4–5 Angle Thumbnail Strip */}
            <div className="grid grid-cols-4 sm:grid-cols-5 gap-2.5 mt-3">
              {galleryImages.map((media, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    aria-label={media.alt}
                    className={`aspect-square rounded-xl bg-white border overflow-hidden flex items-center justify-center transition-all cursor-pointer ${
                      media.isCover ? 'p-0' : 'p-2'
                    } ${
                      isActive
                        ? 'border-[#068F8F] ring-2 ring-[#068F8F]/20'
                        : 'border-[#e5e5e0] opacity-70 hover:opacity-100 hover:border-gray-300'
                    }`}
                  >
                    <img
                      src={media.src}
                      alt={media.alt}
                      className={
                        media.isCover
                          ? 'w-full h-full object-cover'
                          : `max-h-full max-w-full object-contain ${media.imgClass || ''}`
                      }
                    />
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Minimal Info & Controls (All Badges Removed) */}
        <div className="lg:col-span-6 flex flex-col">
          <span className="text-[11px] font-mono font-bold tracking-[0.14em] uppercase text-[#068F8F] mb-2">
            {product.subName || 'BLCK EDITION'}
          </span>

          <h1 className="font-serif text-3xl sm:text-4xl lg:text-[44px] font-bold leading-[1.08] text-[#112340] tracking-tight mb-3">
            {product.name}
          </h1>

          {/* Clean Price Display */}
          <div className="flex items-baseline gap-3 mb-2">
            <span className="text-2xl sm:text-[28px] font-extrabold text-[#112340] font-sans">
              {formatINR(product.price)}
            </span>
            {product.compareAt > product.price && (
              <span className="text-base text-gray-400 line-through font-sans">
                {formatINR(product.compareAt)}
              </span>
            )}
          </div>

          <p className="text-xs text-gray-500 font-sans mb-5">
            Inclusive of all taxes · Same day dispatch across India.
          </p>

          {product.description && (
            <p className="text-[#555] leading-relaxed text-sm sm:text-[15px] mb-6 max-w-xl">
              {product.description}
            </p>
          )}

          {/* Product Meta (SKU from API) */}
          {product.skuCode && (
            <div className="flex flex-wrap items-center gap-3 text-xs font-mono text-gray-600 mb-5">
              <span className="px-2.5 py-1 rounded-lg bg-[#f7f7f4] border border-[#e5e5e0] font-bold text-[#112340]">
                SKU: {product.skuCode}
              </span>
            </div>
          )}

          <div className="h-px bg-[#deded8] mb-5" />

          {/* Dynamic Size Selector from Backend API (no duplicate upper size label) */}
          {availableSizes.length > 0 && (
            <div className="mb-6">
              <div className="flex items-center gap-2.5 flex-wrap">
                {availableSizes.map((sizeCode) => {
                  const isSelected = selectedSize === sizeCode;
                  return (
                    <button
                      key={sizeCode}
                      type="button"
                      onClick={() => setSelectedSize(sizeCode)}
                      aria-pressed={isSelected}
                      className={`h-11 px-5 rounded-lg font-mono font-bold text-xs tracking-wider uppercase border transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-[#041a20] text-white border-[#041a20] shadow-xs'
                          : 'bg-white text-[#112340] border-[#d6d6d0] hover:border-[#068F8F] hover:text-[#068F8F]'
                      }`}
                    >
                      {sizeCode}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Quantity + Add To Bag Inline Bar */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 mt-1">
            <div className="inline-flex items-center justify-between border border-[#d6d6d0] rounded-xl h-[52px] bg-white px-1">
              <button
                type="button"
                onClick={() => setQty(Math.max(1, qty - 1))}
                aria-label="Decrease quantity"
                className="w-11 h-full grid place-items-center text-[#112340] hover:text-[#068F8F] transition-colors cursor-pointer"
              >
                <Minus size={15} />
              </button>
              <span className="min-w-[32px] text-center text-sm font-mono font-bold text-[#112340]">
                {qty}
              </span>
              <button
                type="button"
                onClick={() => setQty((prev) => prev + 1)}
                aria-label="Increase quantity"
                className="w-11 h-full grid place-items-center text-[#112340] hover:text-[#068F8F] transition-colors cursor-pointer"
              >
                <Plus size={15} />
              </button>
            </div>

            <button
              type="button"
              onClick={() => addItem(product, selectedSize || 'One Size', qty)}
              className="w-full sm:w-auto sm:flex-1 min-h-[52px] h-[52px] shrink-0 px-6 rounded-xl bg-[#041a20] hover:bg-[#068F8F] text-white font-mono text-xs sm:text-sm font-bold tracking-[0.08em] uppercase inline-flex items-center justify-center gap-2.5 transition-all duration-200 shadow-sm hover:shadow-md cursor-pointer active:scale-[0.99]"
            >
              <ShoppingBag size={16} strokeWidth={2.2} />
              <span>ADD TO BAG — {formatINR(qty * product.price)}</span>
              <ArrowRight size={16} />
            </button>

            <button
              type="button"
              onClick={() => toggleWishlist(product, 'product')}
              aria-label={isWishlisted(product.id) ? 'Remove from wishlist' : 'Save to wishlist'}
              className={`h-[52px] w-[52px] rounded-xl border flex items-center justify-center transition-all cursor-pointer shrink-0 ${
                isWishlisted(product.id)
                  ? 'bg-[#068F8F] border-[#068F8F] text-white shadow-sm'
                  : 'bg-white border-[#d6d6d0] text-[#112340] hover:border-[#068F8F] hover:text-[#068F8F]'
              }`}
            >
              <Bookmark
                size={18}
                strokeWidth={2.2}
                fill={isWishlisted(product.id) ? 'currentColor' : 'none'}
              />
            </button>
          </div>

          {/* Delivery PIN Code & COD Availability Checker */}
          <PincodeChecker />

          {/* Smooth Collapsible FIT & FABRIC Section */}
          <div className="border-b border-[#112340]/25 pb-4">
            <button
              type="button"
              onClick={() => setFitOpen((prev) => !prev)}
              aria-expanded={fitOpen}
              className="w-full py-1 flex items-center justify-between text-left cursor-pointer group bg-transparent border-0"
            >
              <span className="font-sans font-extrabold text-sm sm:text-[15px] tracking-[0.04em] uppercase text-[#111] group-hover:text-[#068F8F] transition-colors">
                {product.fitFabricTitle || 'FIT & FABRIC COMBED COTTON'}
              </span>
              <span
                className={`w-7 h-7 flex items-center justify-center text-[#111] group-hover:text-[#068F8F] transition-transform duration-300 ${
                  fitOpen ? 'rotate-45' : 'rotate-0'
                }`}
              >
                <Plus size={18} strokeWidth={2} />
              </span>
            </button>

            <div
              className={`grid transition-[grid-template-rows,opacity] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                fitOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
              }`}
            >
              <div className="overflow-hidden">
                <ul className="text-xs sm:text-[13px] text-[#555] leading-[1.9] pt-3 pb-1 pl-5 list-disc space-y-1.5 m-0">
                  {(product.fabricDetails?.length
                    ? product.fabricDetails
                    : [
                        'Combed cotton blend with breathable arch support',
                        'Seamless toe closure for all-day comfort',
                        'High-density jacquard knit crafted in India',
                      ]
                  ).map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* All Related Socks From The Same Category */}
      {relatedProducts.length > 0 && (
        <div className="mt-16 sm:mt-24 pt-12 sm:pt-14 border-t border-[#deded8]">
          <div className="text-center max-w-xl mx-auto mb-8 sm:mb-10">
            <span className="inline-block text-[11px] font-mono font-bold tracking-[0.16em] uppercase text-[#068F8F] mb-2">
              {collectionInfo ? `MORE FROM ${collectionInfo.name}` : 'SIMILAR STYLES'}
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-[#112340] m-0">
              You Might Also Like
            </h2>
            <div className="w-12 h-0.5 bg-[#068F8F] mx-auto mt-3 rounded-full opacity-80" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5 sm:gap-6">
            {relatedProducts.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
