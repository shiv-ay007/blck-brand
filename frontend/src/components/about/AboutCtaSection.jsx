import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';

export default function AboutCtaSection() {
  return (
    <section className="w-full py-16 sm:py-24 bg-[#f7f7f4]" aria-label="Explore BLCK drops">
      <div className="w-[min(100%-32px,1460px)] sm:w-[min(100%-92px,1460px)] mx-auto max-w-6xl">
        <div className="rounded-3xl bg-[#041a20] border border-[#0f4a54] px-7 py-10 sm:px-12 sm:py-14 flex flex-col md:flex-row md:items-center justify-between gap-8 text-white">
          <div>
            <span className="block text-[10.5px] font-mono font-bold tracking-[0.2em] uppercase text-[#7CC5BE] mb-2.5">
              03 / FIND YOUR PAIR
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold tracking-tight text-white m-0">
              Elevate Every <em className="italic font-medium text-[#7CC5BE]">Step.</em>
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3.5 shrink-0">
            <Link
              to="/shop"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#7CC5BE] hover:bg-white text-[#041a20] font-mono text-xs font-extrabold uppercase tracking-wider transition-colors no-underline"
            >
              <span className="text-[#041a20]">Shop Collections</span>
              <ArrowUpRight size={15} className="text-[#041a20]" />
            </Link>

            <Link
              to="/#signature-trio"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl border border-white/25 hover:border-white hover:bg-white text-white hover:text-[#041a20] font-mono text-xs font-extrabold uppercase tracking-wider transition-colors no-underline group"
            >
              <span className="text-white group-hover:text-[#041a20]">View Combos</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
