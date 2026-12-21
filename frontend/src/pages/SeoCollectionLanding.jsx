import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, CheckCircle2, ChevronDown, Loader2 } from 'lucide-react';
import ProductCard from '../components/common/ProductCard.jsx';
import SeoHead from '../components/seo/SeoHead.jsx';
import { useGetAllActiveProductsQuery } from '../store/api/catalogApi.js';
import { normalizeProduct } from '../utils/normalizeProduct.js';
import {
  SEO_LANDING_PAGES,
  buildBreadcrumbSchema,
  buildFaqSchema,
} from '../utils/seoConfig.js';
import NotFound from './NotFound.jsx';

export default function SeoCollectionLanding({ pageKey }) {
  const page = SEO_LANDING_PAGES[pageKey];
  const [openFaq, setOpenFaq] = useState(0);
  const { data: productsRes, isLoading } = useGetAllActiveProductsQuery();

  const products = useMemo(
    () => (productsRes?.data || []).map(normalizeProduct).filter(Boolean).slice(0, 8),
    [productsRes]
  );

  if (!page) {
    return <NotFound />;
  }

  return (
    <section className="w-full bg-[#f7f7f4] text-[#112340] pb-20">
      <SeoHead
        title={page.title}
        description={page.description}
        canonicalPath={page.path}
        ogImage="/assets/shop-hero-banner.jpg"
        schemas={[
          buildBreadcrumbSchema([
            { name: 'Home', url: '/' },
            { name: 'Collections', url: '/collections' },
            { name: page.h1.replace(/\.$/, ''), url: page.path },
          ]),
          buildFaqSchema(page.faqs),
        ]}
      />

      {/* Editorial Hero matching Shop & About */}
      <div className="relative w-full min-h-[290px] sm:min-h-[340px] lg:min-h-[380px] flex items-end bg-[#041a20] text-white overflow-hidden">
        <img
          src="/assets/shop-hero-banner.jpg"
          alt={`${page.h1.replace(/\.$/, '')} — BLCK Streetwear Socks`}
          className="absolute inset-0 w-full h-full object-cover object-[center_45%]"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#041a20]/95 via-[#041a20]/60 to-transparent pointer-events-none"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#041a20]/80 via-transparent to-[#041a20]/45 pointer-events-none"
          aria-hidden="true"
        />

        <div className="w-[min(100%-32px,1460px)] sm:w-[min(100%-92px,1460px)] mx-auto relative z-10 pt-28 pb-9 sm:pb-12">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 font-mono text-[10px] sm:text-[11px] font-bold tracking-[0.16em] uppercase text-[#7CC5BE] mb-3 flex-wrap"
          >
            <Link to="/" className="text-white/75 hover:text-white no-underline">
              HOME
            </Link>
            <span>/</span>
            <Link to="/collections" className="text-white/75 hover:text-white no-underline">
              COLLECTIONS
            </Link>
            <span>/</span>
            <span>{page.eyebrow}</span>
          </nav>

          <h1 className="font-serif text-[clamp(34px,5.5vw,72px)] leading-[0.94] tracking-[-0.02em] text-white m-0 max-w-4xl">
            {page.h1}
          </h1>
          <p className="max-w-2xl text-sm sm:text-base leading-[1.65] text-white/90 font-['Outfit',sans-serif] font-semibold mt-4 mb-6">
            {page.subtitle}
          </p>

          <Link
            to="/shop"
            className="inline-flex items-center gap-2.5 px-6 py-3 rounded-full bg-[#068F8F] hover:bg-[#057373] text-white font-mono text-xs font-bold tracking-[0.12em] uppercase transition-colors no-underline"
          >
            <span>Shop All Socks</span>
            <ArrowUpRight size={15} />
          </Link>
        </div>
      </div>

      {/* Curated Highlights + Editorial Context */}
      <div className="w-[min(100%-32px,1460px)] sm:w-[min(100%-92px,1460px)] mx-auto pt-12 sm:pt-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5 mb-12">
          {page.highlights.map((item) => (
            <div
              key={item.label}
              className="rounded-2xl bg-white border border-[#e5e5e0] p-5 sm:p-6 shadow-xs"
            >
              <div className="inline-flex items-center gap-2 text-[#068F8F] font-mono text-[11px] font-bold uppercase tracking-widest mb-2">
                <CheckCircle2 size={14} />
                <span>{item.label}</span>
              </div>
              <p className="text-sm text-[#4b5563] leading-relaxed m-0">{item.detail}</p>
            </div>
          ))}
        </div>

        {/* Live Catalog Grid */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[#deded8] mb-8">
          <div>
            <span className="font-mono text-[11px] font-bold tracking-[0.16em] uppercase text-[#068F8F]">
              BLCK CATALOG / INDIA
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-[#112340] m-0 mt-1">
              Featured Streetwear &amp; Everyday Socks
            </h2>
          </div>
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-[#112340] hover:text-[#068F8F] transition-colors no-underline"
          >
            <span>Explore Full Shop</span>
            <ArrowUpRight size={15} />
          </Link>
        </div>

        {isLoading ? (
          <div className="py-16 flex flex-col items-center justify-center gap-3">
            <Loader2 size={28} className="animate-spin text-[#068F8F]" />
            <span className="font-mono text-xs uppercase tracking-widest text-[#112340]">
              Loading BLCK Socks...
            </span>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}

        {/* Editorial Guide & Internal Links */}
        <div className="mt-16 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 bg-white rounded-2xl border border-[#e5e5e0] p-6 sm:p-8">
            <h2 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-[#112340] mt-0 mb-4">
              {page.editorialHeading}
            </h2>
            <div className="space-y-4 text-sm sm:text-base text-[#374151] leading-[1.8]">
              {page.editorialParagraphs.map((para, idx) => (
                <p key={idx} className="m-0">
                  {para}
                </p>
              ))}
            </div>

            <div className="mt-7 pt-6 border-t border-[#ecece6]">
              <h3 className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[#068F8F] mt-0 mb-3">
                Explore Related BLCK Pages
              </h3>
              <div className="flex flex-wrap gap-2.5">
                {page.internalLinks.map((lnk) => (
                  <Link
                    key={lnk.to}
                    to={lnk.to}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#f7f7f4] border border-[#deded8] hover:border-[#068F8F] text-xs font-medium text-[#112340] hover:text-[#068F8F] transition-colors no-underline"
                  >
                    <span>{lnk.label}</span>
                    <ArrowUpRight size={13} />
                  </Link>
                ))}
              </div>
            </div>
          </div>

          {/* Visible FAQ Accordion matching FAQPage JSON-LD */}
          <div className="lg:col-span-5 bg-white rounded-2xl border border-[#e5e5e0] p-6 sm:p-8">
            <span className="font-mono text-[10.5px] font-bold uppercase tracking-[0.16em] text-[#068F8F]">
              FREQUENTLY ASKED QUESTIONS
            </span>
            <h2 className="font-serif text-2xl font-bold tracking-tight text-[#112340] mt-1 mb-5">
              Quick Answers
            </h2>

            <div className="divide-y divide-[#ecece6]">
              {page.faqs.map((faq, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={faq.question} className="py-3.5 first:pt-0 last:pb-0">
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                      aria-expanded={isOpen}
                      className="w-full flex items-start justify-between gap-3 text-left bg-transparent border-0 p-0 cursor-pointer"
                    >
                      <h3 className="font-sans text-sm sm:text-[15px] font-semibold text-[#112340] m-0 leading-snug">
                        {faq.question}
                      </h3>
                      <ChevronDown
                        size={17}
                        className={`shrink-0 text-[#068F8F] mt-0.5 transition-transform duration-200 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    <p
                      className={`text-xs sm:text-sm text-[#4b5563] leading-relaxed mt-2.5 mb-0 ${
                        isOpen ? 'block' : 'hidden'
                      }`}
                    >
                      {faq.answer}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
