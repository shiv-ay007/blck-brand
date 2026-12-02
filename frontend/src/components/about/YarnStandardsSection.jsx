import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';

const yarns = [
  {
    number: '01',
    title: 'Combed Cotton',
    meta: '80% Combed Cotton · Arts of Socks & Color Theory',
    line: 'Long-staple yarn knitted on 200 needles for sharp graphics and an anti-loosen stay-up grip.',
    to: '/shop?cat=arts-of-product',
    cta: 'Shop Cotton',
  },
  {
    number: '02',
    title: 'Organic Bamboo',
    meta: '80% Organic Bamboo · Bamboo Collection',
    line: 'Naturally anti-odor, cooling, and silky-soft fiber built for all-day comfort in Indian weather.',
    to: '/shop?cat=bamboo-collection',
    cta: 'Shop Bamboo',
  },
];

export default function YarnStandardsSection() {
  return (
    <section
      className="w-full py-20 sm:py-28 bg-[#041a20] text-white"
      aria-label="Yarn Standards"
    >
      <div className="w-[min(100%-32px,1460px)] sm:w-[min(100%-92px,1460px)] mx-auto max-w-6xl">
        <span className="block text-[10.5px] font-mono font-bold tracking-[0.2em] uppercase text-[#7CC5BE] mb-3">
          01 / YARN STANDARDS
        </span>
        <h2 className="font-serif text-3xl sm:text-5xl font-bold tracking-tight text-white m-0 mb-12 sm:mb-16">
          Two Signature <em className="italic font-medium text-[#7CC5BE]">Yarns.</em>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-10">
          {yarns.map((yarn) => (
            <div
              key={yarn.number}
              className="rounded-3xl border border-[#0f4a54] bg-[#07242c]/70 p-7 sm:p-10 flex flex-col justify-between gap-8"
            >
              <div>
                <span className="block text-xs font-mono font-bold tracking-[0.18em] text-[#7CC5BE] mb-4">
                  {yarn.number}
                </span>
                <h3 className="font-serif text-2xl sm:text-3xl font-bold text-white m-0">
                  {yarn.title}
                </h3>
                <p className="text-[11px] font-mono uppercase tracking-wider text-white/55 mt-2 mb-5">
                  {yarn.meta}
                </p>
                <p className="text-sm text-white/80 leading-relaxed m-0 max-w-md">
                  {yarn.line}
                </p>
              </div>

              <Link
                to={yarn.to}
                className="inline-flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-[#7CC5BE] hover:text-white transition-colors no-underline self-start"
              >
                <span className="text-[#7CC5BE]">{yarn.cta}</span>
                <ArrowUpRight size={15} className="text-[#7CC5BE]" />
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
