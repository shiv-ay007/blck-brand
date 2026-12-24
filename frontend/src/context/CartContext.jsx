import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { products } from '../data/products.js';
import { formatINR } from '../utils/currency.js';
import { showSweetToast } from '../utils/sweetToast.jsx';
import { trackAddToCart } from '../utils/metaPixel.js';

const STORAGE_KEY = 'blck_frontend_demo_cart_v1';
const COUPON_STORAGE_KEY = 'blck_applied_coupon_v1';
const CartContext = createContext(null);

function readInitialCoupon() {
  try {
    const raw = JSON.parse(sessionStorage.getItem(COUPON_STORAGE_KEY) || 'null');
    if (raw && typeof raw === 'object' && raw.code) return raw;
    return null;
  } catch {
    return null;
  }
}

function toProductSnapshot(item) {
  if (!item || typeof item !== 'object') return null;
  const id = item._id || item.id;
  if (!id) return null;
  const unitPrice = Number(item.samplePrice ?? item.price ?? item.salePrice ?? 0);
  return {
    id,
    _id: id,
    slug: id,
    name: item.name || 'BLCK Item',
    image: item.image?.url || item.image || '/assets/blck-monogram.png',
    samplePrice: unitPrice,
    price: unitPrice,
    category: item.category?.name || item.category || 'BLCK',
    ...(item.detailPath ? { detailPath: item.detailPath } : {}),
    ...(item.customKey ? { customKey: item.customKey } : {}),
    ...(Array.isArray(item.selectedProductIds) && item.selectedProductIds.length
      ? { selectedProductIds: item.selectedProductIds }
      : {}),
    ...(Array.isArray(item.selectedSocks) && item.selectedSocks.length
      ? { selectedSocks: item.selectedSocks }
      : {}),
    ...(item.customSelectionText ? { customSelectionText: item.customSelectionText } : {}),
  };
}

function readInitialCart() {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    if (!Array.isArray(stored)) return [];
    return stored
      .filter((row) => row?.productData || products.some((product) => product.id === row.id))
      .map((row) => ({
        id: row.id,
        qty: Math.max(1, Number(row.qty) || 1),
        size: row.size || 'One Size',
        ...(row.customKey ? { customKey: row.customKey } : {}),
        ...(row.productData ? { productData: row.productData } : {}),
      }));
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(readInitialCart);
  const [appliedCoupon, setAppliedCoupon] = useState(readInitialCoupon);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  useEffect(() => {
    if (appliedCoupon) {
      sessionStorage.setItem(COUPON_STORAGE_KEY, JSON.stringify(appliedCoupon));
    } else {
      sessionStorage.removeItem(COUPON_STORAGE_KEY);
    }
  }, [appliedCoupon]);

  const addItem = (idOrProduct, size = 'One Size', qty = 1) => {
    const isObj = typeof idOrProduct === 'object' && idOrProduct !== null;
    const id = isObj ? (idOrProduct._id || idOrProduct.id) : idOrProduct;
    if (!id) return;

    const quantity = Math.max(1, Number(qty) || 1);
    const staticMatch = products.find((product) => product.id === id);
    const matchedProduct = staticMatch || (isObj ? idOrProduct : null);
    if (!matchedProduct) return;

    const productSnapshot = staticMatch ? undefined : toProductSnapshot(matchedProduct);
    const customKey = (isObj && idOrProduct.customKey) || '';

    setItems((existing) => {
      const current = existing.find(
        (row) => row.id === id && row.size === size && (row.customKey || '') === customKey
      );
      if (current) {
        return existing.map((row) =>
          row.id === id && row.size === size && (row.customKey || '') === customKey
            ? {
                ...row,
                qty: row.qty + quantity,
                ...(productSnapshot ? { productData: productSnapshot } : {}),
              }
            : row
        );
      }
      return [
        ...existing,
        {
          id,
          size,
          qty: quantity,
          ...(customKey ? { customKey } : {}),
          ...(productSnapshot ? { productData: productSnapshot } : {}),
        },
      ];
    });

    const displayImage = matchedProduct.image?.url || matchedProduct.image;
    const unitPrice = Number(matchedProduct.samplePrice ?? matchedProduct.price ?? matchedProduct.salePrice ?? 0);
    const customLabel = isObj && idOrProduct.customSelectionText ? ` · ${idOrProduct.customSelectionText}` : '';

    showSweetToast({
      image: displayImage,
      badge: 'Added to Your Bag',
      title: matchedProduct.name,
      subtitle: `Size: ${size} · Qty: ${quantity} · ${formatINR(unitPrice * quantity)}${customLabel}`,
      variant: 'cart',
    });

    trackAddToCart({
      id,
      name: matchedProduct.name,
      price: unitPrice,
      qty: quantity,
      category: matchedProduct.category?.name || matchedProduct.category || 'Socks',
    });
  };

  const addItems = (itemsList, customToastMessage) => {
    if (!Array.isArray(itemsList) || !itemsList.length) return;
    setItems((existing) => {
      const updated = [...existing];
      itemsList.forEach((item) => {
        const isObj = typeof item === 'object' && item !== null;
        const id = isObj ? (item._id || item.id) : item;
        const size = item?.size || 'One Size';
        const quantity = Math.max(1, Number(item?.qty) || 1);
        const staticMatch = products.find((product) => product.id === id);
        const snapshot = staticMatch ? undefined : toProductSnapshot(item?.productData || (isObj && item.name ? item : null));

        if (!staticMatch && !snapshot) return;

        const currentIdx = updated.findIndex(
          (row) => row.id === id && row.size === size && (row.customKey || '') === (item?.customKey || '')
        );
        if (currentIdx >= 0) {
          updated[currentIdx] = {
            ...updated[currentIdx],
            qty: updated[currentIdx].qty + quantity,
            ...(snapshot ? { productData: snapshot } : {}),
          };
        } else {
          updated.push({
            id,
            size,
            qty: quantity,
            ...(item?.customKey ? { customKey: item.customKey } : {}),
            ...(snapshot ? { productData: snapshot } : {}),
          });
        }
      });
      return updated;
    });

    const first = itemsList[0];
    const firstId = typeof first === 'object' ? (first?._id || first?.id) : first;
    const firstProduct =
      products.find((product) => product.id === firstId) || first?.productData || (typeof first === 'object' ? first : null);

    showSweetToast({
      image: firstProduct?.image?.url || firstProduct?.image,
      badge: 'Added to Your Bag',
      title: customToastMessage || `${itemsList.length} Items Added`,
      subtitle: `${itemsList.length} ${itemsList.length === 1 ? 'item' : 'pairs'} added to your bag`,
      variant: 'cart',
    });
  };

  const addToCart = (productOrId, size = 'One Size', qty = 1) => addItem(productOrId, size, qty);

  const updateQty = (id, size, qty, customKey = '') =>
    setItems((current) =>
      current.map((row) =>
        row.id === id && row.size === size && (row.customKey || '') === (customKey || '')
          ? { ...row, qty: Math.max(1, Number(qty) || 1) }
          : row
      )
    );

  const removeItem = (id, size, customKey = '') =>
    setItems((current) =>
      current.filter(
        (row) => !(row.id === id && row.size === size && (row.customKey || '') === (customKey || ''))
      )
    );

  const clearCart = () => {
    setItems([]);
    setAppliedCoupon(null);
  };

  const clearCoupon = () => setAppliedCoupon(null);

  const lines = useMemo(
    () =>
      items
        .map((row) => ({
          ...row,
          product: products.find((product) => product.id === row.id) || row.productData,
        }))
        .filter((row) => row.product),
    [items]
  );

  const itemCount = lines.reduce((total, line) => total + line.qty, 0);
  const subtotal = lines.reduce(
    (total, line) => total + line.qty * (Number(line.product.samplePrice ?? line.product.price ?? 0)),
    0
  );

  const couponStatus = useMemo(() => {
    if (!appliedCoupon || subtotal <= 0) {
      return { discountAmount: 0, isEligible: false, shortfall: 0 };
    }
    const minOrder = Number(appliedCoupon.minOrderValue || 0);
    if (minOrder > 0 && subtotal < minOrder) {
      return { discountAmount: 0, isEligible: false, shortfall: minOrder - subtotal };
    }
    const rawDiscount =
      appliedCoupon.type === 'flat'
        ? Math.min(subtotal, Number(appliedCoupon.value) || 0)
        : Math.min(subtotal, Math.round((subtotal * (Number(appliedCoupon.value) || 0)) / 100));
    return { discountAmount: Math.max(0, rawDiscount), isEligible: true, shortfall: 0 };
  }, [appliedCoupon, subtotal]);

  const discountAmount = couponStatus.discountAmount;
  const finalTotal = subtotal > 0 ? Math.max(1, subtotal - discountAmount) : 0;

  const value = {
    lines,
    itemCount,
    subtotal,
    appliedCoupon,
    setAppliedCoupon,
    clearCoupon,
    couponEligible: couponStatus.isEligible,
    couponShortfall: couponStatus.shortfall,
    discountAmount,
    finalTotal,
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
