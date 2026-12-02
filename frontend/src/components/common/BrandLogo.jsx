import { Link } from 'react-router-dom';

export default function BrandLogo({ inverse = false, teal = false, showTM = false, className = '' }) {
  const colorClasses = teal
    ? '[filter:brightness(0)_saturate(100%)_invert(77%)_sepia(21%)_saturate(760%)_hue-rotate(124deg)_brightness(96%)_contrast(87%)]'
    : inverse
      ? 'brightness-0 invert'
      : '';

  const tmColorClass = teal
    ? 'text-[#7CC5BE]'
    : inverse
      ? 'text-white'
      : 'text-[#041a20]';

  return (
    <Link
      to="/"
      className={`relative inline-block select-none ${className}`}
      aria-label="BLCK home"
    >
      <img
        src="/assets/blck-wordmark.png"
        alt="BLCK"
        className={`w-full max-w-full object-contain ${colorClasses}`}
      />
      {showTM && (
        <span
          aria-hidden="true"
          className={`absolute left-full -top-1.5 ml-1.5 text-[11px] sm:text-xs font-sans font-extrabold tracking-[0.06em] leading-none pointer-events-none ${tmColorClass}`}
        >
          TM
        </span>
      )}
    </Link>
  );
}
