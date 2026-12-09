import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { products, trioCombos, bundleCombos } from '../data/products.js';
import { formatINR } from '../utils/currency.js';
import { showSweetToast } from '../utils/sweetToast.jsx';

const WISHLIST_STORAGE_KEY = 'blck_frontend_demo_wishlist_v1';
const WishlistContext = createContext(null);

const allCombos = [...trioCombos, ...bundleCombos];
const findComboById = (id) => allCombos.find((combo) => combo.id === id);

function readInitialWishlist() {
  try {
    const stored = JSON.parse(localStorage.getItem(WISHLIST_STORAGE_KEY) || '[]');
    if (!Array.isArray(stored)) return [];
    return stored.filter((entry) => {
      if (!entry?.id) return false;
      if (entry.productData) return true;
      if (entry.type === 'combo') {
        return Boolean(findComboById(entry.id));
      }
      return products.some((p) => p.id === entry.id);
    });
  } catch {
    return [];
  }
}

export function WishlistProvider({ children }) {
  const [entries, setEntries] = useState(readInitialWishlist);
  const [wishlistDrawerOpen, setWishlistDrawerOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(entries));
  }, [entries]);

  const isWishlisted = (id) => entries.some((entry) => entry.id === id);

  const toggleWishlist = (itemOrId, type = 'product') => {
    const isObj = typeof itemOrId === 'object' && itemOrId !== null;
    const id = isObj ? (itemOrId._id || itemOrId.id) : itemOrId;
    const isCombo = type === 'combo';
    const staticItem = isCombo
      ? findComboById(id)
      : products.find((p) => p.id === id);
    const dataItem = staticItem || (isObj ? itemOrId : null);

    if (!dataItem) return;

    const comboPackLabel = isCombo ? dataItem.packLabel || '3-Pack Combo' : '';
    const alreadySaved = entries.some((entry) => entry.id === id);
    const displayImage = isCombo
      ? dataItem.socks?.[0]?.image || dataItem.image
      : dataItem.image?.url || dataItem.image;
    const displayPrice = Number(dataItem.samplePrice ?? dataItem.price ?? 0);
    const displayCategory = isCombo
      ? dataItem.pairBadge || 'Combo'
      : dataItem.category?.name || dataItem.category || 'BLCK';

    const productSnapshot = !staticItem
      ? {
          id,
          _id: id,
          slug: id,
          name: dataItem.name,
          image: displayImage || '/assets/blck-monogram.png',
          samplePrice: displayPrice,
          price: displayPrice,
          category: displayCategory,
          ...(isCombo ? { socks: dataItem.socks, packLabel: comboPackLabel } : {}),
        }
      : undefined;

    if (alreadySaved) {
      setEntries((prev) => prev.filter((entry) => entry.id !== id));
      showSweetToast({
        image: displayImage,
        badge: 'Removed from Wishlist',
        title: dataItem.name,
        subtitle: isCombo ? comboPackLabel : displayCategory,
        variant: 'wishlist-remove',
      });
    } else {
      setEntries((prev) => [
        { id, type: isCombo ? 'combo' : 'product', ...(productSnapshot ? { productData: productSnapshot } : {}) },
        ...prev,
      ]);
      showSweetToast({
        image: displayImage,
        badge: 'Saved to Wishlist',
        title: dataItem.name,
        subtitle: isCombo
          ? `${comboPackLabel} · ${formatINR(dataItem.price)}`
          : `${displayCategory} · ${formatINR(displayPrice)}`,
        variant: 'wishlist-add',
      });
    }
  };

  const removeFromWishlist = (id) => {
    setEntries((prev) => prev.filter((entry) => entry.id !== id));
  };

  const clearWishlist = () => setEntries([]);

  const wishlistItems = useMemo(
    () =>
      entries
        .map((entry) => {
          if (entry.type === 'combo') {
            const combo = findComboById(entry.id) || entry.productData;
            return combo ? { type: 'combo', id: combo.id, data: combo } : null;
          }
          const product = products.find((p) => p.id === entry.id) || entry.productData;
          return product ? { type: 'product', id: product.id, data: product } : null;
        })
        .filter(Boolean),
    [entries]
  );

  const value = {
    wishlistItems,
    wishlistCount: wishlistItems.length,
    isWishlisted,
    toggleWishlist,
    removeFromWishlist,
    clearWishlist,
    wishlistDrawerOpen,
    setWishlistDrawerOpen,
  };

  return (
    <WishlistContext.Provider value={value}>
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const context = useContext(WishlistContext);
  if (!context) throw new Error('useWishlist must be used within WishlistProvider');
  return context;
}
