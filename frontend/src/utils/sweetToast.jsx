import toast from 'react-hot-toast';
import { Bookmark, Check, Trash2, X } from 'lucide-react';

const SINGLE_TOAST_ID = 'blck-single-toast';
let toastNonce = 0;

/**
 * Displays strictly ONE active SweetAlert-style toast in the top-right corner.
 * Reusing the fixed toast id guarantees multiple rapid clicks never stack toasts.
 */
export function showSweetToast({
  image,
  badge = 'Added to Your Bag',
  title,
  subtitle,
  variant = 'cart', // 'cart' | 'wishlist-add' | 'wishlist-remove'
}) {
  toastNonce += 1;
  const currentNonce = toastNonce;

  const isRemove = variant === 'wishlist-remove';
  const BadgeIcon = isRemove
    ? Trash2
    : variant === 'wishlist-add'
      ? Bookmark
      : Check;

  const badgeBg = isRemove ? 'bg-neutral-600' : 'bg-[#068F8F]';
  const dotColor = isRemove ? 'bg-white/50' : 'bg-[#7CC5BE]';
  const labelColor = isRemove ? 'text-white/75' : 'text-[#7CC5BE]';

  toast.custom(
    (t) => (
      <div
        key={currentNonce}
        className={`relative w-[90vw] max-w-[380px] overflow-hidden rounded-2xl bg-[#041a20] border border-[#165863] text-white shadow-[0_20px_50px_rgba(4,26,32,0.5)] transition-all duration-300 ease-out pointer-events-auto ${
          t.visible
            ? 'opacity-100 translate-x-0 scale-100'
            : 'opacity-0 translate-x-6 scale-95'
        }`}
        role="status"
        aria-live="polite"
      >
        <div className="flex items-center gap-3.5 p-3.5 sm:p-4">
          {/* Thumbnail + Animated Status Icon Badge */}
          <div className="relative w-12 h-12 rounded-xl bg-white p-1.5 flex items-center justify-center shrink-0">
            {image && (
              <img
                src={image}
                alt={title}
                className="max-h-full max-w-full object-contain"
              />
            )}
            <span
              className={`absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full ${badgeBg} border-2 border-[#041a20] text-white flex items-center justify-center shadow-sm`}
            >
              <BadgeIcon
                size={10}
                strokeWidth={2.8}
                fill={variant === 'wishlist-add' ? 'currentColor' : 'none'}
              />
            </span>
          </div>

          {/* Title & Meta */}
          <div className="flex-1 min-w-0">
            <div
              className={`flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-[0.14em] ${labelColor}`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${dotColor} animate-pulse`} />
              <span>{badge}</span>
            </div>
            <p className="font-serif text-sm font-bold text-white truncate mt-0.5 mb-0">
              {title}
            </p>
            {subtitle && (
              <p className="text-[11px] font-mono text-white/70 truncate mt-0.5 mb-0">
                {subtitle}
              </p>
            )}
          </div>

          {/* Close */}
          <button
            type="button"
            onClick={() => toast.dismiss(t.id)}
            aria-label="Close notification"
            className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 text-white/75 hover:text-white flex items-center justify-center transition-colors shrink-0 cursor-pointer border-0"
          >
            <X size={13} />
          </button>
        </div>

        {/* Shrinking Timer Progress Bar */}
        <div className="h-[3px] w-full bg-white/10 overflow-hidden">
          <div
            key={`bar-${currentNonce}`}
            className="h-full w-full bg-gradient-to-r from-[#068F8F] via-[#7CC5BE] to-[#068F8F] animate-toast-timer"
          />
        </div>
      </div>
    ),
    { id: SINGLE_TOAST_ID, duration: 2800 }
  );
}
