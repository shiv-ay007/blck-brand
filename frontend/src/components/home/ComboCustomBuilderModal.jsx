import { useEffect, useMemo, useState } from 'react';
import { Check, Loader2, Plus, RotateCcw, ShoppingBag, SlidersHorizontal, X } from 'lucide-react';
import { useGetCategoriesWithProductsQuery } from '../../store/api/catalogApi.js';
import { normalizeProduct } from '../../utils/normalizeProduct.js';
import { formatINR } from '../../utils/currency.js';
import {
  buildCustomComboCartPayload,
  resolveComboCategoryInfo,
} from '../../utils/comboCustomPicker.js';

export default function ComboCustomBuilderModal({
  isOpen,
  combo,
  onClose,
  onAddCustomCombo,
}) {
  const { data: categoriesRes, isLoading } = useGetCategoriesWithProductsQuery(undefined, {
    skip: !isOpen,
  });

  const [selectedSocks, setSelectedSocks] = useState([]);

  useEffect(() => {
    if (!isOpen || !combo) return;
    const defaults = (combo.socks || []).slice(0, 3);
    setSelectedSocks(defaults);
  }, [isOpen, combo]);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  const { categoryId, categoryName } = useMemo(
    () => resolveComboCategoryInfo(combo),
    [combo]
  );

  const categoryProducts = useMemo(() => {
    const groups = categoriesRes?.data || [];
    if (!groups.length || !combo) return combo?.socks || [];

    const firstSockId = String(combo.socks?.[0]?.id || combo.socks?.[0]?._id || '');
    const normalizedCatName = categoryName.toLowerCase();

    const matchedGroup =
      groups.find((g) => categoryId && String(g._id) === categoryId) ||
      groups.find(
        (g) => normalizedCatName && String(g.name || '').trim().toLowerCase() === normalizedCatName
      ) ||
      groups.find((g) =>
        (g.products || []).some((p) => String(p._id || p.id) === firstSockId)
      );

    const list = (matchedGroup?.products || combo.socks || [])
      .filter((p) => p?.isActive !== false && p?.isDeleted !== true)
      .map(normalizeProduct)
      .filter(Boolean);

    return list.length ? list : combo.socks || [];
  }, [categoriesRes, combo, categoryId, categoryName]);

  if (!isOpen || !combo) return null;

  const pickedCounts = selectedSocks.reduce((acc, item) => {
    const id = String(item.id || item._id);
    acc[id] = (acc[id] || 0) + 1;
    return acc;
  }, {});

  const handleAddSock = (sock) => {
    if (selectedSocks.length >= 3) return;
    const sockId = String(sock.id || sock._id);
    const currentCount = pickedCounts[sockId] || 0;
    const stockLimit = Number(sock.stock);
    if (!Number.isNaN(stockLimit) && stockLimit > 0 && currentCount >= stockLimit) {
      return;
    }
    setSelectedSocks((prev) => [...prev, sock]);
  };

  const handleRemoveAt = (slotIdx) => {
    setSelectedSocks((prev) => prev.filter((_, idx) => idx !== slotIdx));
  };

  const handleResetDefault = () => {
    setSelectedSocks((combo.socks || []).slice(0, 3));
  };

  const handleConfirmAdd = () => {
    if (selectedSocks.length !== 3) return;
    const payload = buildCustomComboCartPayload(combo, selectedSocks);
    onAddCustomCombo?.(payload);
    onClose?.();
  };

  const remainingSlots = 3 - selectedSocks.length;
  const displayCollection = categoryName || combo.collectionName || 'Collection';

  return (
    <div
      className="fixed inset-0 z-[1200] flex items-center justify-center p-3 sm:p-5 bg-[#04161d]/70 backdrop-blur-xs font-sans"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Build your custom ${displayCollection} 3-pair combo`}
    >
      <div
        className="w-full max-w-3xl max-h-[92vh] bg-white rounded-3xl border border-[#deded8] shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 sm:px-7 py-4 sm:py-5 border-b border-[#ecece6] bg-[#fafaf8] flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="inline-flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-[0.14em] text-[#068F8F] mb-1">
              <SlidersHorizontal size={12} />
              <span>{displayCollection} · Mix &amp; Match 3 Pairs</span>
            </div>
            <h3 className="text-lg sm:text-2xl font-black text-[#112340] font-serif uppercase tracking-tight m-0 leading-tight">
              BUILD YOUR {combo.name}
            </h3>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-white border border-gray-200 hover:border-[#04161d] text-gray-600 hover:text-[#04161d] flex items-center justify-center transition-colors shrink-0 cursor-pointer"
            aria-label="Close combo customizer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-5 sm:px-7 py-5 space-y-5">
          {/* 3-Slot Selected Tray */}
          <div className="rounded-2xl bg-[#f7f7f4] border border-[#e5e5e0] p-3.5 sm:p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#112340]">
                YOUR 3-PAIR BOX ({selectedSocks.length} / 3 SELECTED)
              </span>

              <div className="flex items-center gap-2">
                {selectedSocks.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setSelectedSocks([])}
                    className="text-[11px] font-mono font-semibold text-gray-500 hover:text-rose-600 underline bg-transparent border-0 p-0 cursor-pointer"
                  >
                    Clear All
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleResetDefault}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-[#deded8] hover:border-[#068F8F] text-[10px] font-mono font-bold uppercase text-[#112340] cursor-pointer"
                >
                  <RotateCcw size={10} />
                  Default 3
                </button>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
              {[0, 1, 2].map((slotIdx) => {
                const slotItem = selectedSocks[slotIdx];
                if (!slotItem) {
                  return (
                    <div
                      key={`empty-slot-${slotIdx}`}
                      className="rounded-xl border-2 border-dashed border-[#068F8F]/40 bg-white/60 min-h-[108px] sm:min-h-[120px] p-2 flex flex-col items-center justify-center text-center gap-1"
                    >
                      <span className="w-7 h-7 rounded-full bg-[#7CC5BE]/20 text-[#068F8F] flex items-center justify-center">
                        <Plus size={14} strokeWidth={2.5} />
                      </span>
                      <span className="text-[10px] sm:text-[11px] font-mono font-bold text-[#068F8F]">
                        Pick {slotIdx === 0 ? '1st' : slotIdx === 1 ? '2nd' : '3rd'} Pair
                      </span>
                    </div>
                  );
                }

                return (
                  <div
                    key={`filled-slot-${slotIdx}-${slotItem.id}`}
                    className="relative rounded-xl border border-[#068F8F]/40 bg-white min-h-[108px] sm:min-h-[120px] p-2 sm:p-2.5 flex flex-col items-center justify-between shadow-2xs"
                  >
                    <button
                      type="button"
                      onClick={() => handleRemoveAt(slotIdx)}
                      aria-label={`Remove ${slotItem.name}`}
                      className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-[#04161d] hover:bg-rose-600 text-white flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <X size={11} strokeWidth={2.8} />
                    </button>

                    <div className="h-14 sm:h-16 w-full flex items-center justify-center p-1">
                      <img
                        src={slotItem.image}
                        alt={slotItem.name}
                        className="max-h-full max-w-full object-contain"
                      />
                    </div>
                    <span className="text-[10px] sm:text-[11px] font-semibold text-[#112340] text-center line-clamp-1 w-full">
                      {slotItem.name}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Available Socks in Same Category */}
          <div>
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-gray-500">
                PICK ANY 3 FROM {displayCollection.toUpperCase()} ({categoryProducts.length} STYLES)
              </span>
              <span className="text-[11px] font-mono text-gray-400">
                Repeats allowed
              </span>
            </div>

            {isLoading ? (
              <div className="py-12 flex items-center justify-center gap-2 text-xs font-mono text-gray-500">
                <Loader2 size={16} className="animate-spin text-[#068F8F]" />
                <span>Loading {displayCollection} socks...</span>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                {categoryProducts.map((prod) => {
                  const prodId = String(prod.id || prod._id);
                  const countInBox = pickedCounts[prodId] || 0;
                  const outOfStock = prod.stock !== undefined && Number(prod.stock) <= 0;
                  const maxForStock =
                    prod.stock !== undefined && Number(prod.stock) > 0 && countInBox >= Number(prod.stock);
                  const canAdd = selectedSocks.length < 3 && !outOfStock && !maxForStock;

                  return (
                    <button
                      key={prodId}
                      type="button"
                      disabled={!canAdd}
                      onClick={() => handleAddSock(prod)}
                      className={`group/card w-full text-left rounded-2xl border p-2.5 flex flex-col justify-between transition-all duration-200 ease-out ${
                        canAdd
                          ? 'cursor-pointer hover:-translate-y-0.5 hover:shadow-md hover:border-[#068F8F] active:scale-[0.97]'
                          : 'cursor-not-allowed opacity-85'
                      } ${
                        countInBox > 0
                          ? 'border-[#068F8F] bg-[#068F8F]/[0.04] ring-1 ring-[#068F8F]/25'
                          : 'border-[#e5e5e0] bg-white'
                      }`}
                    >
                      <div className="w-full">
                        <div className="relative aspect-square w-full rounded-xl bg-[#f8fafc] border border-gray-100 p-2 flex items-center justify-center mb-2 overflow-hidden">
                          <img
                            src={prod.image}
                            alt={prod.name}
                            className={`max-h-full max-w-full object-contain transition-transform duration-300 ease-out ${
                              canAdd ? 'group-hover/card:scale-105' : ''
                            }`}
                          />
                          {countInBox > 0 && (
                            <span className="absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded-full bg-[#068F8F] text-white font-mono text-[10px] font-bold flex items-center gap-0.5 shadow-xs">
                              <Check size={10} strokeWidth={3} />
                              {countInBox > 1 ? `×${countInBox}` : '1'}
                            </span>
                          )}
                        </div>

                        <p className="text-xs font-bold text-[#112340] line-clamp-1 m-0">
                          {prod.name}
                        </p>
                        <p className="text-[10px] font-mono text-gray-500 mt-0.5 mb-2 truncate">
                          {prod.subName || prod.productCode || displayCollection}
                        </p>
                      </div>

                      <span
                        className={`w-full py-2 px-2.5 rounded-xl text-[11px] font-mono font-bold uppercase tracking-wider flex items-center justify-center gap-1 transition-all duration-200 ${
                          canAdd
                            ? 'bg-[#04161d] group-hover/card:bg-[#068F8F] text-white'
                            : 'bg-gray-100 text-gray-400'
                        }`}
                      >
                        {outOfStock ? (
                          <span>Sold Out</span>
                        ) : selectedSocks.length >= 3 ? (
                          <span>Box Full</span>
                        ) : (
                          <>
                            <Plus size={12} strokeWidth={2.5} />
                            <span>Add Pair</span>
                          </>
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Footer CTA */}
        <div className="px-5 sm:px-7 py-4 border-t border-[#ecece6] bg-white flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-3 self-start sm:self-auto">
            <span className="text-xl sm:text-2xl font-black text-[#112340] font-sans">
              {formatINR(combo.price)}
            </span>
            {combo.compareAt > combo.price && (
              <span className="text-xs text-gray-400 line-through font-sans">
                {formatINR(combo.compareAt)}
              </span>
            )}
            {combo.savings > 0 && (
              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md">
                Save {formatINR(combo.savings)}
              </span>
            )}
          </div>

          <button
            type="button"
            disabled={selectedSocks.length !== 3}
            onClick={handleConfirmAdd}
            className={`w-full sm:w-auto sm:min-w-[280px] py-3.5 px-6 rounded-xl font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all ${
              selectedSocks.length === 3
                ? 'bg-[#04161d] hover:bg-[#068F8F] text-white shadow-md cursor-pointer'
                : 'bg-gray-200 text-gray-500 cursor-not-allowed'
            }`}
          >
            <ShoppingBag size={15} strokeWidth={2.2} />
            <span>
              {selectedSocks.length === 3
                ? `ADD CUSTOM 3-PAIR BOX • ${formatINR(combo.price)}`
                : `PICK ${remainingSlots} MORE PAIR${remainingSlots > 1 ? 'S' : ''}`}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
