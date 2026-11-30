import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { products } from '../data/products.js';

const STORAGE_KEY = 'blck_frontend_demo_cart_v1';
const CartContext = createContext(null);

function readInitialCart() {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    if (!Array.isArray(stored)) return [];
    return stored
      .filter((row) => products.some((product) => product.id === row.id))
      .map((row) => ({
        id: row.id,
        qty: Math.min(10, Math.max(1, Number(row.qty) || 1)),
        size: 'One Size',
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
    const quantity = Math.min(10, Math.max(1, Number(qty) || 1));
    if (!products.some((product) => product.id === id)) return;
    setItems((existing) => {
      const current = existing.find((row) => row.id === id && row.size === size);
      if (current) {
        return existing.map((row) =>
          row.id === id && row.size === size
            ? { ...row, qty: Math.min(10, row.qty + quantity) }
            : row
        );
      }
      return [...existing, { id, size, qty: quantity }];
    });
    toast.success('Added to your bag');
    setDrawerOpen(true);
  };

  const addItems = (itemsList, customToastMessage) => {
    if (!Array.isArray(itemsList) || !itemsList.length) return;
    setItems((existing) => {
      let updated = [...existing];
      itemsList.forEach((item) => {
        const id = typeof item === 'object' && item?.id ? item.id : item;
        const size = item?.size || 'One Size';
        const quantity = Math.min(10, Math.max(1, Number(item?.qty) || 1));
        if (!products.some((product) => product.id === id)) return;
        const currentIdx = updated.findIndex((row) => row.id === id && row.size === size);
        if (currentIdx >= 0) {
          updated[currentIdx] = {
            ...updated[currentIdx],
            qty: Math.min(10, updated[currentIdx].qty + quantity),
          };
        } else {
          updated.push({ id, size, qty: quantity });
        }
      });
      return updated;
    });
    toast.success(customToastMessage || `Added ${itemsList.length} items to bag`, {
      icon: '🧦',
      duration: 2500,
    });
    setDrawerOpen(true);
  };

  const addToCart = (productOrId, size = 'One Size', qty = 1) => addItem(productOrId, size, qty);

  const updateQty = (id, size, qty) =>
    setItems((current) =>
      current.map((row) =>
        row.id === id && row.size === size
          ? { ...row, qty: Math.min(10, Math.max(1, Number(qty) || 1)) }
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
