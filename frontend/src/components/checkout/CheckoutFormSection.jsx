import { useState } from 'react';
import { ArrowLeft, ArrowRight, LockKeyhole } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext.jsx';
import { formatINR } from '../../utils/currency.js';

const initialForm = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  address: '',
  apartment: '',
  city: '',
  state: '',
  pincode: '',
  country: 'India',
};

const formFields = [
  { name: 'firstName', label: 'First name', required: true },
  { name: 'lastName', label: 'Last name', required: true },
  { name: 'email', label: 'Email', type: 'email', required: true },
  { name: 'phone', label: 'Phone number', type: 'tel', required: true },
  { name: 'address', label: 'Street address', required: true, wide: true },
  { name: 'apartment', label: 'Apartment, suite etc. (optional)', wide: true },
  { name: 'city', label: 'City', required: true },
  { name: 'state', label: 'State', required: true },
  { name: 'pincode', label: 'PIN code', required: true, inputMode: 'numeric' },
];

export default function CheckoutFormSection() {
  const { lines, subtotal, clearCart } = useCart();
  const navigate = useNavigate();
  const [form, setForm] = useState(initialForm);

  const handleChange = (event) =>
    setForm((prev) => ({ ...prev, [event.target.name]: event.target.value }));

  const submit = (event) => {
    event.preventDefault();
    if (!lines.length) return;
    if (!/^\d{6}$/.test(form.pincode.trim())) {
      window.alert('Please enter a valid 6-digit PIN code.');
      return;
    }
    // DEMO: no payment is captured, no order is sent to a server, and no address is persisted.
    const demoOrder = {
      id: `BLCK-DEMO-${Date.now().toString().slice(-7)}`,
      name: form.firstName.trim(),
      subtotal,
      count: lines.reduce((sum, line) => sum + line.qty, 0),
    };
    sessionStorage.setItem('blck_demo_last_order', JSON.stringify(demoOrder));
    clearCart();
    navigate('/order-confirmed', { replace: true });
  };

  return (
    <section className="w-[min(100%-32px,1460px)] sm:w-[min(100%-92px,1460px)] mx-auto pt-[72px] sm:pt-[86px] pb-[120px] min-h-[65vh]">
      <div className="pt-[75px] sm:pt-[100px] pb-[48px] sm:pb-[65px]">
        <span className="inline-block font-serif text-[11px] font-bold tracking-[0.16em] uppercase text-[#112340]">
          ALMOST THERE
        </span>
        <h1 className="font-serif text-[clamp(58px,13vw,90px)] lg:text-[clamp(70px,9.5vw,150px)] leading-[0.82] tracking-[-0.02em] text-[#112340] mt-6 mb-0">
          CHECKOUT.
        </h1>
      </div>

      {lines.length ? (
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.65fr)_minmax(300px,0.85fr)] gap-[50px] lg:gap-[70px] items-start">
          <form className="flex flex-col" onSubmit={submit}>
            <div className="flex items-start gap-[17px] bg-[#e6eee9] border border-[#9fc6b0] p-[21px] mb-[50px]">
              <LockKeyhole size={20} className="text-[#147b5b] shrink-0 mt-0.5" />
              <div>
                <strong className="block font-serif text-xs font-bold text-[#112340]">
                  FRONTEND DEMONSTRATION ONLY
                </strong>
                <p className="mt-1.5 text-[#536b5e] text-xs leading-[1.65] mb-0">
                  No real order will be placed or payment collected. Connect a secure backend and payment gateway before launch.
                </p>
              </div>
            </div>

            <h2 className="font-serif text-[22px] font-bold tracking-[-0.02em] text-[#112340] mb-8">
              CONTACT & SHIPPING DETAILS
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-[22px]">
              {formFields.map((field) => (
                <label
                  key={field.name}
                  className={`flex flex-col gap-[9px] min-w-0 ${field.wide ? 'sm:col-span-2' : ''}`}
                >
                  <span className="font-serif text-[10px] font-bold tracking-[0.08em] uppercase text-[#112340]">
                    {field.label}
                    {field.required && ' *'}
                  </span>
                  <input
                    required={field.required}
                    type={field.type || 'text'}
                    inputMode={field.inputMode}
                    name={field.name}
                    value={form[field.name]}
                    onChange={handleChange}
                    autoComplete="off"
                    className="border border-[#d2d2cd] bg-transparent outline-none min-w-0 px-[17px] py-4 rounded-none transition-colors w-full text-sm focus:border-[#0e0e0e]"
                  />
                </label>
              ))}
              <label className="sm:col-span-2 flex flex-col gap-[9px] min-w-0">
                <span className="font-serif text-[10px] font-bold tracking-[0.08em] uppercase text-[#112340]">
                  Country *
                </span>
                <select
                  name="country"
                  value={form.country}
                  onChange={handleChange}
                  className="border border-[#d2d2cd] bg-transparent outline-none min-w-0 px-[17px] py-4 rounded-none transition-colors w-full text-sm focus:border-[#0e0e0e]"
                >
                  <option>India</option>
                </select>
              </label>
            </div>

            <div className="mt-[55px] mb-7">
              <h2 className="font-serif text-[22px] font-bold tracking-[-0.02em] text-[#112340] mb-8">
                PAYMENT
              </h2>
              <div className="flex items-start gap-4 p-[22px] border border-[#ddd] bg-transparent">
                <LockKeyhole size={19} className="text-[#666] shrink-0 mt-0.5" />
                <div>
                  <strong className="block text-sm font-bold text-[#112340]">
                    Payments not yet enabled
                  </strong>
                  <p className="text-xs text-[#777] mt-1 mb-0 leading-normal">
                    This preview safely simulates a checkout without requesting card details.
                  </p>
                </div>
              </div>
            </div>

            <button
              className="min-h-[55px] w-full border border-transparent inline-flex justify-between items-center px-6 transition-all duration-200 font-serif text-xs font-bold tracking-[0.07em] whitespace-nowrap bg-[#0e0e0e] text-white hover:bg-[#147b5b] hover:-translate-y-0.5 cursor-pointer"
              type="submit"
            >
              <span>PLACE DEMO ORDER</span>
              <ArrowRight size={18} />
            </button>

            <Link
              to="/cart"
              className="flex items-center justify-center gap-2 font-serif text-[11px] font-bold tracking-[0.06em] text-center mt-5 text-[#112340] hover:text-[#14a36d] transition-colors"
            >
              <ArrowLeft size={14} /> RETURN TO BAG
            </Link>
          </form>

          <aside className="bg-[#ecece8] p-6 sm:p-[34px] lg:sticky lg:top-[112px]">
            <h2 className="font-serif text-[25px] font-bold tracking-[-0.02em] text-[#112340] mb-8">
              YOUR ORDER
            </h2>
            {lines.map((line) => (
              <div
                className="grid grid-cols-[70px_1fr_auto] gap-3.5 items-center mb-[22px]"
                key={line.id + line.size}
              >
                <div className="relative w-[70px] h-[76px]">
                  <img
                    src={line.product.image}
                    alt={line.product.name}
                    className="w-[70px] h-[76px] object-cover bg-white"
                  />
                  <span className="absolute -top-2 -right-2 bg-[#151515] text-white rounded-full text-[10px] px-[7px] py-0.5 font-mono font-bold leading-none">
                    {line.qty}
                  </span>
                </div>
                <div className="min-w-0">
                  <strong className="block text-xs font-bold font-serif text-[#112340] truncate">
                    {line.product.name}
                  </strong>
                  <p className="text-[11px] text-[#888] mt-1.5 mb-0">
                    BLCK / {line.size}
                  </p>
                </div>
                <span className="text-xs font-bold font-serif whitespace-nowrap text-[#112340]">
                  {formatINR(line.product.samplePrice * line.qty)}
                </span>
              </div>
            ))}

            <div className="py-[18px] border-b border-[#d2d2cb] flex items-center justify-between gap-2.5 font-serif text-[11px] font-bold tracking-[0.06em] text-[#112340]">
              <span>SUBTOTAL</span>
              <strong className="text-[15px] font-bold">{formatINR(subtotal)}</strong>
            </div>
            <div className="py-[18px] border-b border-[#d2d2cb] flex items-center justify-between gap-2.5 font-serif text-[11px] font-bold tracking-[0.06em] text-[#112340]">
              <span>SHIPPING</span>
              <span className="font-semibold text-neutral-600">NOT CALCULATED</span>
            </div>
            <div className="py-7 border-b-0 flex items-center justify-between gap-2.5 font-serif text-[11px] font-bold tracking-[0.06em] text-[#112340]">
              <span>DEMO ITEMS TOTAL</span>
              <strong className="text-[15px] font-bold">{formatINR(subtotal)}</strong>
            </div>
          </aside>
        </div>
      ) : (
        <div className="border-t border-[#deded8] pt-[90px] pb-[140px] grid justify-items-center text-center">
          <h2 className="font-serif text-[clamp(40px,6vw,80px)] text-[#112340] tracking-[-0.02em] mt-0 mb-4 font-bold">
            YOUR BAG IS EMPTY.
          </h2>
          <Link
            className="min-h-[55px] border border-transparent inline-flex justify-between items-center gap-9 px-6 transition-all duration-200 font-serif text-xs font-bold tracking-[0.07em] whitespace-nowrap bg-[#0e0e0e] text-white hover:bg-[#147b5b] hover:-translate-y-0.5 cursor-pointer"
            to="/shop"
          >
            <span>BACK TO SHOP</span>
            <ArrowRight size={18} />
          </Link>
        </div>
      )}
    </section>
  );
}
