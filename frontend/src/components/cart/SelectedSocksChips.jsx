export default function SelectedSocksChips({ socks = [], compact = false }) {
  if (!Array.isArray(socks) || !socks.length) return null;

  const grouped = [];
  const byKey = new Map();
  for (const sock of socks) {
    const key = String(sock?.id || sock?.productId || sock?._id || sock?.name || '');
    if (!key) continue;
    if (byKey.has(key)) {
      byKey.get(key).qty += Number(sock?.qty) || 1;
    } else {
      const entry = {
        key,
        name: sock?.name || 'BLCK Socks',
        image: sock?.image || '/assets/blck-monogram.png',
        qty: Number(sock?.qty) || 1,
      };
      byKey.set(key, entry);
      grouped.push(entry);
    }
  }

  if (!grouped.length) return null;

  return (
    <div className="mt-2 flex flex-wrap gap-1.5">
      {grouped.map((item) => (
        <div
          key={item.key}
          className={`inline-flex items-center gap-1.5 rounded-lg border border-[#068F8F]/25 bg-[#068F8F]/[0.05] pr-2 pl-1 py-0.5 max-w-full ${
            compact ? 'text-[10px]' : 'text-[11px]'
          }`}
          title={item.name}
        >
          <img
            src={item.image}
            alt={item.name}
            className={`${
              compact ? 'w-5 h-5' : 'w-6 h-6'
            } rounded bg-white border border-gray-200/80 object-contain p-0.5 shrink-0`}
          />
          <span className="font-semibold text-[#112340] truncate max-w-[140px]">
            {item.name}
          </span>
          {item.qty > 1 && (
            <span className="font-mono font-bold text-[#068F8F] shrink-0">
              ×{item.qty}
            </span>
          )}
        </div>
      ))}
    </div>
  );
}
