import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { Check, X } from 'lucide-react';
import { products } from '../data/products.js';
import { formatINR } from '../utils/currency.js';

const STORAGE_KEY = 'blck_frontend_demo_cart_v1';
const CartContext = createContext(null);

function showCartSweetToast({ image, title, subtitle }) {
  toast.custom(
    (t) => (
      <div
        className={`relative w-[90vw] max-w-[380px] overflow-hidden rounded-2xl bg-[#041a20] border border-[#165863] text-white shadow-[0_20px_50px_rgba(4,26,32,0.5)] transition-all duration-300 ease-out pointer-events-auto ${
          t.visible
            ? 'opacity-100 translate-x-0 scale-100'
            : 'opacity-0 translate-x-6 scale-95'
        }`}
        role="status"
        aria-live="polite"
      >
        <div className="flex items-center gap-3.5 p-3.5 sm:p-4">
          {/* Product Thumbnail + SweetAlert Animated Check Ring */}
          <div className="relative w-12 h-12 rounded-xl bg-white p-1.5 flex items-center justify-center shrink-0">
            {image && (
              <img
                src={image}
                alt={title}
                className="max-h-full max-w-full object-contain"
              />
            )}
            <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-[#068F8F] border-2 border-[#041a20] text-white flex items-center justify-center shadow-sm">
              <Check size={11} strokeWidth={3} />
            </span>
          </div>

          {/* SweetAlert Title & Details */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-[0.14em] text-[#7CC5BE]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#7CC5BE] animate-pulse" />
              <span>Added to Your Bag</span>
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

          {/* Dismiss Button */}
          <button
            type="button"
            onClick={() => toast.dismiss(t.id)}
            aria-label="Close notification"
            className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 text-white/75 hover:text-white flex items-center justify-center transition-colors shrink-0 cursor-pointer border-0"
          >
            <X size={13} />
          </button>
        </div>

        {/* SweetAlert Animated Timer Progress Bar */}
        <div className="h-[3px] w-full bg-white/10 overflow-hidden">
          <div className="h-full w-full bg-gradient-to-r from-[#068F8F] via-[#7CC5BE] to-[#068F8F] animate-toast-timer" />
        </div>
      </div>
    ),
    { duration: 2800 }
  );
}

function readInitialCart() {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    if (!Array.isArray(stored)) return [];
    return stored
      .filter((row) => products.some((product) => product.id === row.id))
      .map((row) => ({
        id: row.id,
        qty: Math.max(1, Number(row.qty) || 1),
        size: row.size || 'One Size',
      }));
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(readInitialCart);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const addItem = (idOrProduct, size = 'One Size', qty = 1) => {
    const id = typeof idOrProduct === 'object' && idOrProduct?.id ? idOrProduct.id : idOrProduct;
    const quantity = Math.max(1, Number(qty) || 1);
    const matchedProduct = products.find((product) => product.id === id);
    if (!matchedProduct) return;

    setItems((existing) => {
      const current = existing.find((row) => row.id === id && row.size === size);
      if (current) {
        return existing.map((row) =>
          row.id === id && row.size === size
            ? { ...row, qty: row.qty + quantity }
            : row
        );
      }
      return [...existing, { id, size, qty: quantity }];
    });

    showCartSweetToast({
      image: matchedProduct.image,
      title: matchedProduct.name,
      subtitle: `Size: ${size} · Qty: ${quantity} · ${formatINR(matchedProduct.samplePrice * quantity)}`,
    });
  };

  const addItems = (itemsList, customToastMessage) => {
    if (!Array.isArray(itemsList) || !itemsList.length) return;
    setItems((existing) => {
      let updated = [...existing];
      itemsList.forEach((item) => {
        const id = typeof item === 'object' && item?.id ? item.id : item;
        const size = item?.size || 'One Size';
        const quantity = Math.max(1, Number(item?.qty) || 1);
        if (!products.some((product) => product.id === id)) return;
        const currentIdx = updated.findIndex((row) => row.id === id && row.size === size);
        if (currentIdx >= 0) {
          updated[currentIdx] = {
            ...updated[currentIdx],
            qty: updated[currentIdx].qty + quantity,
          };
        } else {
          updated.push({ id, size, qty: quantity });
        }
      });
      return updated;
    });

    const firstId = typeof itemsList[0] === 'object' ? itemsList[0]?.id : itemsList[0];
    const firstProduct = products.find((product) => product.id === firstId);
    showCartSweetToast({
      image: firstProduct?.image,
      title: customToastMessage || `${itemsList.length} Items Added`,
      subtitle: `${itemsList.length} pairs added to your bag`,
    });
  };

  const addToCart = (productOrId, size = 'One Size', qty = 1) => addItem(productOrId, size, qty);

  const updateQty = (id, size, qty) =>
    setItems((current) =>
      current.map((row) =>
        row.id === id && row.size === size
          ? { ...row, qty: Math.max(1, Number(qty) || 1) }
          : row
      )
    );

  const removeItem = (id, size) =>
    setItems((current) =>
      current.filter((row) => !(row.id === id && row.size === size))
    );

  const clearCart = () => setItems([]);

  const lines = useMemo(
    () =>
      items
        .map((row) => ({
          ...row,
          product: products.find((product) => product.id === row.id),
        }))
        .filter((row) => row.product),
    [items]
  );

  const itemCount = lines.reduce((total, line) => total + line.qty, 0);
  const subtotal = lines.reduce(
    (total, line) => total + line.qty * line.product.samplePrice,
    0
  );

  const value = {
    lines,
    itemCount,
    subtotal,
    addItem,
    addItems,
    addToCart,
    updateQty,
    removeItem,
    clearCart,
    drawerOpen,
    setDrawerOpen,
  };

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used within CartProvider');
  return context;
}
