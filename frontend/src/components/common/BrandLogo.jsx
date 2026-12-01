import { Link } from 'react-router-dom';

export default function BrandLogo({ inverse = false, teal = false, className = '' }) {
  const colorClasses = teal
    ? '[filter:brightness(0)_saturate(100%)_invert(77%)_sepia(21%)_saturate(760%)_hue-rotate(124deg)_brightness(96%)_contrast(87%)]'
    : inverse
      ? 'brightness-0 invert'
      : '';

  return (
    <Link
      to="/"
      className={`inline-block select-none ${className}`}
      aria-label="BLCK home"
    >
      <img
        src="/assets/blck-wordmark.png"
        alt="BLCK"
        className={`w-full max-w-full object-contain ${colorClasses}`}
      />
    </Link>
  );
}
