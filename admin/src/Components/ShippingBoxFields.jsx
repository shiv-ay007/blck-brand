import { Package } from 'lucide-react';

export default function ShippingBoxFields({
  lengthCm,
  widthCm,
  heightCm,
  weightGrams,
  onChange,
  minWeight = 10,
  weightLabel = 'Weight (grams)',
  title = 'Delhivery Box Size & Weight',
}) {
  const l = Math.max(1, Number(lengthCm) || 0);
  const w = Math.max(1, Number(widthCm) || 0);
  const h = Math.max(1, Number(heightCm) || 0);
  const volumetricGrams = l && w && h ? Math.round(((l * w * h) / 5000) * 1000) : 0;

  return (
    <div className="p-4 bg-[#fbfbfa] border border-[#deded8] rounded-2xl space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="text-xs font-semibold text-neutral-800 uppercase tracking-wider font-mono flex items-center gap-2">
          <Package size={15} className="text-[#028f99]" />
          <span>{title}</span>
        </label>
        {volumetricGrams > 0 && (
          <span className="text-[11px] font-mono text-neutral-500">
            Volumetric Wt:{' '}
            <strong className="text-neutral-800">{volumetricGrams}g</strong>
          </span>
        )}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div>
          <label className="block text-[11px] font-semibold text-neutral-600 uppercase tracking-wider mb-1 font-mono">
            Length (cm)
          </label>
          <input
            type="number"
            min="1"
            step="0.5"
            required
            value={lengthCm}
            onChange={(e) => onChange('lengthCm', e.target.value)}
            className="w-full px-3 py-2 text-xs border border-[#deded8] rounded-xl focus:outline-none focus:ring-1 focus:ring-neutral-900 bg-white font-mono font-bold"
          />
        </div>

        <div>
          <label className="block text-[11px] font-semibold text-neutral-600 uppercase tracking-wider mb-1 font-mono">
            Width (cm)
          </label>
          <input
            type="number"
            min="1"
            step="0.5"
            required
            value={widthCm}
            onChange={(e) => onChange('widthCm', e.target.value)}
            className="w-full px-3 py-2 text-xs border border-[#deded8] rounded-xl focus:outline-none focus:ring-1 focus:ring-neutral-900 bg-white font-mono font-bold"
          />
        </div>

        <div>
          <label className="block text-[11px] font-semibold text-neutral-600 uppercase tracking-wider mb-1 font-mono">
            Height (cm)
          </label>
          <input
            type="number"
            min="1"
            step="0.5"
            required
            value={heightCm}
            onChange={(e) => onChange('heightCm', e.target.value)}
            className="w-full px-3 py-2 text-xs border border-[#deded8] rounded-xl focus:outline-none focus:ring-1 focus:ring-neutral-900 bg-white font-mono font-bold"
          />
        </div>

        <div>
          <label className="block text-[11px] font-semibold text-neutral-600 uppercase tracking-wider mb-1 font-mono">
            {weightLabel}
          </label>
          <input
            type="number"
            min={minWeight}
            step="10"
            required
            value={weightGrams}
            onChange={(e) => onChange('weightGrams', e.target.value)}
            className="w-full px-3 py-2 text-xs border border-[#deded8] rounded-xl focus:outline-none focus:ring-1 focus:ring-neutral-900 bg-white font-mono font-bold"
          />
        </div>
      </div>

      <p className="text-[11px] text-neutral-500 font-mono m-0">
        Sent directly to Delhivery API as Box Dimension ({l || 25} × {w || 15} × {h || 10} cm).
      </p>
    </div>
  );
}
