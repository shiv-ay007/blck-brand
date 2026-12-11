import { Link, NavLink, useParams } from 'react-router-dom';
import {
  ArrowUpRight,
  Calendar,
  FileText,
  Mail,
  MessageCircle,
  RefreshCw,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { policiesData, findPolicyBySlug } from '../../data/policiesData.js';

const iconBySlug = {
  shipping: Truck,
  returns: RefreshCw,
  privacy: ShieldCheck,
  terms: FileText,
};

export default function PoliciesContentSection() {
  const { slug } = useParams();
  const selected = findPolicyBySlug(slug);

  return (
    <section className="w-full bg-[#f7f7f4] text-[#112340] min-h-[75vh] pb-20">
      {/* Dark Obsidian Policy Hero Banner */}
      <div className="relative w-full min-h-[245px] sm:min-h-[285px] flex items-end bg-[#041a20] text-white overflow-hidden">
        <div
          className="absolute -top-24 right-1/4 w-96 h-96 rounded-full bg-[#068F8F]/20 blur-[120px] pointer-events-none"
          aria-hidden="true"
        />
        <div className="w-[min(100%-32px,1460px)] sm:w-[min(100%-92px,1460px)] mx-auto relative z-10 pt-28 pb-9 sm:pb-11">
          <span className="inline-block font-mono text-[10.5px] font-bold tracking-[0.2em] uppercase text-[#7CC5BE] mb-2.5">
            BLCK™ LEGAL &amp; SUPPORT / {selected ? selected.eyebrow : 'INFORMATION DESK'}
          </span>
          <h1 className="font-serif text-[clamp(36px,6vw,74px)] leading-[0.9] tracking-[-0.02em] text-white m-0 uppercase">
            {selected ? selected.title : 'POLICIES & HELP.'}
          </h1>

          <div className="flex flex-wrap items-center gap-2.5 mt-4">
            {selected?.updatedLabel && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#09373f] border border-[#165863] text-[11px] font-mono font-bold text-[#7CC5BE]">
                <Calendar size={12} />
                {selected.updatedLabel}
              </span>
            )}
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-[10px] font-mono font-bold uppercase tracking-wider text-white/85">
              <img
                src="/assets/blck-wordmark.png"
                alt="BLCK"
                className="h-3 w-auto object-contain brightness-0 invert"
              />
              <span>OFFICIAL</span>
            </span>
          </div>
        </div>
      </div>

      {/* Main Content Layout: Sticky Policy Sidebar + Structured Policy Body */}
      <div className="w-[min(100%-32px,1460px)] sm:w-[min(100%-92px,1460px)] mx-auto pt-10 sm:pt-14 grid grid-cols-1 lg:grid-cols-[290px_1fr] gap-8 lg:gap-12 items-start">
        {/* Sidebar Navigation */}
        <aside className="lg:sticky lg:top-28 flex flex-col gap-4">
          <nav
            aria-label="Policy pages"
            className="rounded-2xl bg-white border border-[#deded8] p-2.5 shadow-2xs flex flex-col gap-1"
          >
            {policiesData.map((policy) => {
              const Icon = iconBySlug[policy.slug] || FileText;
              return (
                <NavLink
                  key={policy.slug}
                  to={`/policies/${policy.slug}`}
                  className={({ isActive }) => {
                    const active = isActive || (selected && selected.slug === policy.slug);
                    return `flex items-center justify-between gap-3 px-4 py-3.5 rounded-xl text-xs font-mono font-bold uppercase tracking-wider transition-all no-underline ${
                      active
                        ? 'bg-[#041a20] text-white shadow-xs'
                        : 'text-[#112340] hover:bg-[#f7f7f4] hover:text-[#068F8F]'
                    }`;
                  }}
                >
                  {({ isActive }) => {
                    const active = isActive || (selected && selected.slug === policy.slug);
                    return (
                      <>
                        <span className="inline-flex items-center gap-2.5">
                          <Icon
                            size={15}
                            className={active ? 'text-[#7CC5BE]' : 'text-[#068F8F]'}
                          />
                          <span className={active ? 'text-white' : 'text-[#112340]'}>
                            {policy.navLabel}
                          </span>
                        </span>
                        <ArrowUpRight
                          size={14}
                          className={active ? 'text-[#7CC5BE]' : 'text-gray-400'}
                        />
                      </>
                    );
                  }}
                </NavLink>
              );
            })}
          </nav>

          {/* Compact Support Quick Box */}
          <div className="rounded-2xl bg-[#041a20] border border-[#0f4a54] p-5 text-white">
            <span className="block text-[10px] font-mono font-bold uppercase tracking-[0.18em] text-[#7CC5BE] mb-2">
              CUSTOMER CARE
            </span>
            <p className="text-xs text-white/75 leading-relaxed m-0 mb-4">
              Mon – Sat · 9am to 6pm IST. Need quick help with shipping or an exchange?
            </p>
            <div className="flex flex-col gap-2.5 text-xs font-mono">
              <a
                href="mailto:Contact@blckofficial.com"
                className="inline-flex items-center gap-2 text-[#7CC5BE] hover:text-white transition-colors no-underline break-all"
              >
                <Mail size={13} className="shrink-0" />
                <span className="text-[#7CC5BE]">Contact@blckofficial.com</span>
              </a>
              <a
                href="https://wa.me/919899733351"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-[#7CC5BE] hover:text-white transition-colors no-underline"
              >
                <MessageCircle size={13} className="shrink-0" />
                <span className="text-[#7CC5BE]">+91 9899733351</span>
              </a>
            </div>
          </div>
        </aside>

        {/* Main Policy Content Area */}
        <div className="min-w-0">
          {selected ? (
            <div className="rounded-3xl bg-white border border-[#deded8] p-6 sm:p-10 md:p-12 shadow-2xs">
              {/* Intro Lead */}
              <div className="pb-7 mb-8 border-b border-[#ecece6]">
                <p className="text-sm sm:text-base text-[#374151] leading-[1.85] m-0">
                  {selected.intro}
                </p>
              </div>

              {/* Numbered Policy Sections */}
              <div className="space-y-8 sm:space-y-10">
                {selected.sections.map((sec) => (
                  <article
                    key={sec.number}
                    className="pb-8 border-b border-[#f0f0ea] last:border-b-0 last:pb-0"
                  >
                    <div className="flex items-center gap-3 mb-3.5">
                      <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#041a20] text-[#7CC5BE] font-mono font-black text-xs shrink-0">
                        {sec.number}
                      </span>
                      <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#112340] m-0">
                        {sec.heading}
                      </h2>
                    </div>

                    <div className="sm:pl-11 space-y-3">
                      {sec.paragraphs?.map((para, idx) => (
                        <p
                          key={idx}
                          className="text-sm sm:text-[15px] text-gray-600 leading-[1.8] m-0"
                        >
                          {para}
                        </p>
                      ))}

                      {sec.bullets && (
                        <ul className="space-y-2 my-3 pl-0 list-none">
                          {sec.bullets.map((bullet, idx) => (
                            <li
                              key={idx}
                              className="flex items-start gap-2.5 text-sm sm:text-[15px] text-[#1f2937] leading-[1.7]"
                            >
                              <span
                                className="w-1.5 h-1.5 rounded-full bg-[#068F8F] mt-2.5 shrink-0"
                                aria-hidden="true"
                              />
                              <span>{bullet}</span>
                            </li>
                          ))}
                        </ul>
                      )}

                      {sec.callout && (
                        <div className="mt-4 p-4 sm:p-5 rounded-xl bg-[#f7f7f4] border-l-4 border-[#068F8F]">
                          <strong className="block text-[11px] font-mono font-extrabold uppercase tracking-wider text-[#041a20] mb-1">
                            {sec.callout.label}
                          </strong>
                          <p className="text-xs sm:text-sm text-[#374151] leading-relaxed m-0">
                            {sec.callout.text}
                          </p>
                        </div>
                      )}

                      {sec.details && (
                        <div className="mt-4 rounded-2xl bg-[#f7f7f4] border border-[#e5e5e0] p-4 sm:p-5 space-y-2.5">
                          {sec.details.map((row) => (
                            <div
                              key={row.label}
                              className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-3 text-xs sm:text-sm"
                            >
                              <span className="font-mono font-bold uppercase tracking-wider text-[#068F8F] sm:min-w-[180px] shrink-0 text-[11px]">
                                {row.label}:
                              </span>
                              {row.href ? (
                                <a
                                  href={row.href}
                                  target={row.href.startsWith('http') ? '_blank' : undefined}
                                  rel={row.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                                  className="font-semibold text-[#112340] hover:text-[#068F8F] underline underline-offset-2 transition-colors break-all"
                                >
                                  {row.value}
                                </a>
                              ) : (
                                <span className="font-medium text-[#1f2937]">{row.value}</span>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </article>
                ))}
              </div>

              {selected.closingNote && (
                <div className="mt-8 pt-6 border-t border-[#ecece6]">
                  <p className="text-xs sm:text-sm font-semibold text-[#112340] m-0">
                    {selected.closingNote}
                  </p>
                </div>
              )}
            </div>
          ) : (
            /* Overview grid when visiting /policies directly */
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {policiesData.map((policy) => {
                const Icon = iconBySlug[policy.slug] || FileText;
                return (
                  <Link
                    key={policy.slug}
                    to={`/policies/${policy.slug}`}
                    className="group rounded-2xl bg-white border border-[#deded8] hover:border-[#068F8F] p-6 sm:p-7 flex flex-col justify-between gap-5 shadow-2xs hover:shadow-md transition-all no-underline"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-3 mb-4">
                        <span className="w-10 h-10 rounded-xl bg-[#041a20] text-[#7CC5BE] flex items-center justify-center">
                          <Icon size={18} />
                        </span>
                        <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-gray-400">
                          {policy.updatedLabel}
                        </span>
                      </div>
                      <h2 className="font-serif text-2xl font-bold text-[#112340] group-hover:text-[#068F8F] transition-colors m-0 mb-2">
                        {policy.title}
                      </h2>
                      <p className="text-xs sm:text-sm text-gray-500 leading-relaxed m-0 line-clamp-3">
                        {policy.intro}
                      </p>
                    </div>

                    <span className="inline-flex items-center gap-1.5 text-xs font-mono font-bold uppercase tracking-wider text-[#068F8F]">
                      Read Full Policy <ArrowUpRight size={14} />
                    </span>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
