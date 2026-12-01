import { Check, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatINR } from '../../utils/currency.js';

export default function ConfirmationSection() {
  let order = null;
  try {
    order = JSON.parse(sessionStorage.getItem('blck_demo_last_order') || 'null');
  } catch {
    order = null;
  }

  return (
    <section className="w-[min(100%-32px,1460px)] sm:w-[min(100%-92px,1460px)] mx-auto pt-[72px] sm:pt-[86px] pb-[120px] min-h-[65vh] flex items-center justify-center">
      <div className="max-w-[670px] mx-auto my-[60px] sm:my-[100px] text-center w-full">
        <div className="w-[87px] h-[87px] border-2 border-[#111] rounded-full grid place-items-center mx-auto mb-[34px] text-[#111]">
          <Check size={38} />
        </div>
        <span className="inline-block font-serif text-[11px] font-bold tracking-[0.16em] uppercase text-[#112340]">
          BLCK / ORDER PREVIEW
        </span>
        <h1 className="whitespace-pre-line font-serif text-[clamp(55px,8vw,110px)] leading-[0.92] text-[#112340] my-[22px] tracking-[-0.02em]">
          {order ? 'DEMO ORDER\nCOMPLETE.' : 'NO DEMO ORDER\nFOUND.'}
        </h1>
        {order ? (
          <>
            <p className="leading-[1.8] text-[#696969] text-[15px] max-w-[540px] mx-auto">
              Thanks, {order.name}. This is a frontend preview only. No actual purchase was made
              and no payment or order was sent to BLCK.
            </p>
            <div className="flex flex-wrap justify-center gap-6 sm:gap-12 border-y border-[#deded8] py-[27px] my-9">
              <span className="flex flex-col gap-2.5 font-serif font-bold text-[10px] tracking-[0.08em] text-[#999] uppercase">
                DEMO REFERENCE <strong className="text-[13px] text-[#111]">{order.id}</strong>
              </span>
              <span className="flex flex-col gap-2.5 font-serif font-bold text-[10px] tracking-[0.08em] text-[#999] uppercase">
                ITEMS <strong className="text-[13px] text-[#111]">{order.count}</strong>
              </span>
              <span className="flex flex-col gap-2.5 font-serif font-bold text-[10px] tracking-[0.08em] text-[#999] uppercase">
                DEMO TOTAL <strong className="text-[13px] text-[#111]">{formatINR(order.subtotal)}</strong>
              </span>
            </div>
          </>
        ) : (
          <p className="leading-[1.8] text-[#696969] text-[15px] mb-8">
            Start with a product to see how the checkout confirmation screen works.
          </p>
        )}
        <Link
          to="/shop"
          className="min-h-[55px] border border-transparent inline-flex justify-between items-center gap-9 px-6 transition-all duration-200 font-serif text-xs font-bold tracking-[0.07em] whitespace-nowrap bg-[#0e0e0e] text-white hover:bg-[#147b5b] hover:-translate-y-0.5 cursor-pointer"
        >
          <span>BACK TO THE SHOP</span>
          <ArrowRight size={18} />
        </Link>
      </div>
    </section>
  );
}
