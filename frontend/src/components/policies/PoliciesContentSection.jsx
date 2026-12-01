import { NavLink, useParams } from 'react-router-dom';

const policies = [
  {
    slug: 'shipping',
    title: 'Shipping information',
    description:
      'Delivery destinations, service levels, charges, estimated dispatch times and shipment tracking need to be finalized by the BLCK team before the store accepts live orders.',
  },
  {
    slug: 'returns',
    title: 'Returns & exchanges',
    description:
      'Return eligibility, exchange conditions, reporting windows, refund methods and support process require formal confirmation before launch.',
  },
  {
    slug: 'privacy',
    title: 'Privacy policy',
    description:
      'A client-approved privacy notice is required, covering data collected, processing purposes, any payment/shipping processors, retention periods and customer rights.',
  },
  {
    slug: 'terms',
    title: 'Terms of service',
    description:
      'The final terms should define checkout conditions, availability, pricing, delivery responsibilities, liability limitations and governing law. Obtain legal review before publishing.',
  },
];

export default function PoliciesContentSection() {
  const { slug } = useParams();
  const selected = policies.find((policy) => policy.slug === slug);

  return (
    <section className="w-[min(100%-32px,1460px)] sm:w-[min(100%-92px,1460px)] mx-auto pt-[72px] sm:pt-[86px] pb-[120px] min-h-[65vh]">
      <div className="pt-[75px] sm:pt-[100px] pb-[48px] sm:pb-[65px]">
        <span className="inline-block font-serif text-[11px] font-bold tracking-[0.16em] uppercase text-[#112340]">
          BLCK / INFORMATION DESK
        </span>
        <h1 className="font-serif text-[clamp(58px,13vw,90px)] lg:text-[clamp(70px,9.5vw,150px)] leading-[0.82] tracking-[-0.02em] text-[#112340] mt-6 mb-0">
          {selected ? selected.title.toUpperCase() : 'POLICIES & HELP.'}
        </h1>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-[260px_1fr] lg:grid-cols-[300px_1fr] gap-10 md:gap-20 border-t border-[#deded8] pt-[55px]">
        <nav aria-label="Policy pages" className="flex flex-col gap-1.5">
          {policies.map((policy) => (
            <NavLink
              key={policy.slug}
              to={`/policies/${policy.slug}`}
              className={({ isActive }) =>
                `border-b border-[#deded8] py-[19px] px-0.5 font-serif font-bold text-xs uppercase transition-colors ${
                  isActive ? 'text-[#0c9670]' : 'text-[#112340] hover:text-[#0c9670]'
                }`
              }
            >
              {policy.title} ↗
            </NavLink>
          ))}
        </nav>
        <div className="max-w-[760px]">
          {selected ? (
            <>
              <span className="inline-block font-serif text-[11px] font-bold tracking-[0.16em] uppercase text-[#112340]">
                CUSTOMER INFORMATION
              </span>
              <h2 className="font-serif text-[clamp(38px,5vw,65px)] text-[#112340] my-[21px] tracking-tight">
                {selected.title}
              </h2>
              <p className="text-[17px] text-[#777] leading-[1.95] mb-5">{selected.description}</p>
            </>
          ) : (
            <>
              <h2 className="font-serif text-[clamp(38px,5vw,65px)] text-[#112340] my-[21px] tracking-tight">
                THE IMPORTANT DETAILS.
              </h2>
              <p className="text-[17px] text-[#777] leading-[1.95] mb-5">
                Explore the individual information pages from the menu. Official policies are
                pending client review.
              </p>
            </>
          )}
          <div className="my-[38px] p-[27px] border-l-4 border-[#157e5c] bg-[#e5eae5]">
            <strong className="block font-serif font-bold text-xs text-[#112340]">
              CLIENT APPROVAL REQUIRED
            </strong>
            <p className="text-[13px] text-[#56625c] leading-[1.8] mt-2 mb-0">
              This is placeholder guidance for the frontend design, not a finalized company
              policy. Replace it with approved legal and operational text before accepting
              orders.
            </p>
          </div>
          <p className="text-[17px] text-[#777] leading-[1.95]">
            For questions, contact{' '}
            <a
              href="mailto:blckofficial2026@gmail.com"
              className="text-[#157e5c] font-semibold underline underline-offset-2 hover:text-[#0e0e0e] transition-colors"
            >
              blckofficial2026@gmail.com
            </a>{' '}
            or WhatsApp{' '}
            <a
              href="https://wa.me/919899733351"
              target="_blank"
              rel="noreferrer"
              className="text-[#157e5c] font-semibold underline underline-offset-2 hover:text-[#0e0e0e] transition-colors"
            >
              +91 98997 33351
            </a>
            .
          </p>
        </div>
      </div>
    </section>
  );
}
