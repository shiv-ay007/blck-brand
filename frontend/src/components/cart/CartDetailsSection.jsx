import { ArrowRight, Minus, Plus, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCart } from '../../context/CartContext.jsx';
import { formatINR } from '../../utils/currency.js';

export default function CartDetailsSection() {
  const { lines, itemCount, subtotal, updateQty, removeItem } = useCart();

  return (
    <section className="w-[min(100%-32px,1460px)] sm:w-[min(100%-92px,1460px)] mx-auto pt-[72px] sm:pt-[86px] pb-[120px] min-h-[65vh]">
      <div className="pt-[75px] sm:pt-[100px] pb-[48px] sm:pb-[65px]">
        <span className="inline-block font-serif text-[11px] font-bold tracking-[0.16em] uppercase text-[#112340]">
          WHAT YOU PICKED
        </span>
        <h1 className="font-serif text-[clamp(58px,13vw,90px)] lg:text-[clamp(70px,9.5vw,150px)] leading-[0.82] tracking-[-0.02em] text-[#112340] mt-6 mb-0">
          YOUR BAG
          <span className="text-[clamp(26px,3vw,50px)] align-top text-[#aaa] font-serif font-normal">
            {' '}
            ({itemCount})
          </span>
        </h1>
      </div>

      {lines.length ? (
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.65fr)_minmax(300px,0.85fr)] gap-[50px] lg:gap-[70px] items-start">
          <div className="flex flex-col">
            {lines.map((line) => (
              <div
                className="grid grid-cols-[110px_1fr_auto] sm:grid-cols-[155px_1fr_auto] gap-[18px] sm:gap-[25px] border-t border-[#deded8] py-6"
                key={line.id + line.size}
              >
                <Link to={`/product/${line.product.slug}`}>
                  <img
                    src={line.product.image}
                    alt={line.product.name}
                    className="w-[110px] sm:w-[155px] h-[120px] sm:h-[164px] object-cover bg-[#f0f0ef]"
                  />
                </Link>
                <div className="flex flex-col items-start">
                  <Link
                    to={`/product/${line.product.slug}`}
                    className="font-serif text-lg sm:text-[22px] font-bold tracking-[-0.04em] text-[#112340] hover:text-[#14a36d] transition-colors"
                  >
                    {line.product.name}
                  </Link>
                  <p className="text-[#888] text-xs mt-2 mb-6">BLCK / {line.size}</p>
                  <div className="flex items-center gap-5 mt-auto">
                    <div className="inline-flex items-center border border-[#ccc] min-h-[36px] bg-transparent">
                      <button
                        className="border-0 bg-transparent w-9 h-[34px] grid place-items-center text-inherit hover:bg-black/5 transition-colors cursor-pointer"
                        onClick={() => updateQty(line.id, line.size, line.qty - 1)}
                        aria-label="Decrease quantity"
                      >
                        <Minus size={14} />
                      </button>
                      <span className="min-w-[29px] text-center text-xs font-medium">{line.qty}</span>
                      <button
                        className="border-0 bg-transparent w-9 h-[34px] grid place-items-center text-inherit hover:bg-black/5 transition-colors cursor-pointer"
                        onClick={() => updateQty(line.id, line.size, line.qty + 1)}
                        aria-label="Increase quantity"
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                    <button
                      className="border-0 bg-transparent text-[#777] hover:text-[#0e0e0e] transition-colors p-1 cursor-pointer"
                      onClick={() => removeItem(line.id, line.size)}
                      aria-label="Remove item"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
                <strong className="font-serif text-[15px] font-bold text-[#112340]">
                  {formatINR(line.product.samplePrice * line.qty)}
                </strong>
              </div>
            ))}
          </div>

          <aside className="bg-[#ecece8] p-6 sm:p-[31px] lg:sticky lg:top-[110px]">
            <h2 className="font-serif text-[25px] font-bold tracking-[-0.02em] text-[#112340] mb-8">
              ORDER SUMMARY
            </h2>
            <div className="py-[18px] border-b border-[#d2d2cb] flex items-center justify-between gap-2.5 font-serif text-[11px] font-bold tracking-[0.06em] text-[#112340]">
              <span>SUBTOTAL</span>
              <strong className="text-[15px] font-bold">{formatINR(subtotal)}</strong>
            </div>
            <div className="py-[18px] border-b border-[#d2d2cb] flex items-center justify-between gap-2.5 font-serif text-[11px] font-bold tracking-[0.06em] text-[#112340]">
              <span>DELIVERY</span>
              <span className="font-semibold text-neutral-600">TO BE CONFIRMED</span>
            </div>
            <div className="py-7 border-b-0 flex items-center justify-between gap-2.5 font-serif text-[11px] font-bold tracking-[0.06em] text-[#112340]">
              <span>ITEMS TOTAL</span>
              <strong className="text-[15px] font-bold">{formatINR(subtotal)}</strong>
            </div>
            <p className="text-xs text-[#777] leading-[1.7] mt-1 mb-6">
              Sample prices only. Payment and shipping are not connected to a backend.
            </p>
            <Link
              className="min-h-[55px] w-full border border-transparent inline-flex justify-between items-center px-6 transition-all duration-200 font-serif text-xs font-bold tracking-[0.07em] whitespace-nowrap bg-[#0e0e0e] text-white hover:bg-[#147b5b] hover:-translate-y-0.5"
              to="/checkout"
            >
              <span>CONTINUE TO CHECKOUT</span>
              <ArrowRight size={18} />
            </Link>
            <Link
              className="flex items-center justify-center gap-2 font-serif text-[11px] font-bold tracking-[0.06em] text-center mt-5 text-[#112340] hover:text-[#14a36d] transition-colors"
              to="/shop"
            >
              ← CONTINUE SHOPPING
            </Link>
          </aside>
        </div>
      ) : (
        <div className="border-t border-[#deded8] pt-[90px] pb-[140px] grid justify-items-center text-center">
          <img src="/assets/blck-monogram.png" alt="BLCK" className="w-[90px] mb-6" />
          <h2 className="font-serif text-[clamp(40px,6vw,80px)] text-[#112340] tracking-[-0.02em] mt-0 mb-4 font-bold">
            YOUR BAG IS EMPTY.
          </h2>
          <p className="text-[#777] mb-7 text-sm">There is always room for something different.</p>
          <Link
            className="min-h-[55px] border border-transparent inline-flex justify-between items-center gap-9 px-6 transition-all duration-200 font-serif text-xs font-bold tracking-[0.07em] whitespace-nowrap bg-[#0e0e0e] text-white hover:bg-[#147b5b] hover:-translate-y-0.5"
            to="/shop"
          >
            <span>SHOP THE DROP</span>
            <ArrowRight size={18} />
          </Link>
        </div>
      )}
    </section>
  );
}
