export const META_PIXEL_ID = '3624425197719386';

export function trackMetaEvent(eventName, params = {}, options) {
  if (typeof window === 'undefined' || typeof window.fbq !== 'function') return;
  try {
    if (options && typeof options === 'object') {
      window.fbq('track', eventName, params, options);
    } else {
      window.fbq('track', eventName, params);
    }
  } catch {
    // Never break UI interactions if pixel is blocked by browser/ad-blocker
  }
}

export function trackPageView() {
  trackMetaEvent('PageView');
}

export function trackViewContent({ id, name, price, category = 'Socks' }) {
  if (!id && !name) return;
  trackMetaEvent('ViewContent', {
    content_ids: [String(id || name)],
    content_name: name || 'BLCK Socks',
    content_category: category,
    content_type: 'product',
    value: Number(price) || 0,
    currency: 'INR',
  });
}

export function trackAddToCart({ id, name, price, qty = 1, category = 'Socks' }) {
  if (!id && !name) return;
  const quantity = Math.max(1, Number(qty) || 1);
  const unitPrice = Number(price) || 0;
  trackMetaEvent('AddToCart', {
    content_ids: [String(id || name)],
    content_name: name || 'BLCK Socks',
    content_category: category,
    content_type: 'product',
    value: unitPrice * quantity,
    currency: 'INR',
    contents: [
      {
        id: String(id || name),
        quantity,
        item_price: unitPrice,
      },
    ],
  });
}

export function trackInitiateCheckout({ items = [], total = 0, numItems = 1 }) {
  const contents = items.map((item) => ({
    id: String(item.id || item.itemId || item.name),
    quantity: Math.max(1, Number(item.qty) || 1),
    item_price: Number(item.unitPrice) || 0,
  }));

  trackMetaEvent('InitiateCheckout', {
    content_ids: contents.map((c) => c.id),
    contents,
    content_type: 'product',
    num_items: Math.max(1, Number(numItems) || contents.length || 1),
    value: Number(total) || 0,
    currency: 'INR',
  });
}

export function trackPurchase({ orderId, items = [], total = 0 }) {
  const contents = items.map((item) => ({
    id: String(item.itemId || item.id || item.name),
    quantity: Math.max(1, Number(item.qty) || 1),
    item_price: Number(item.unitPrice) || 0,
  }));

  trackMetaEvent(
    'Purchase',
    {
      content_ids: contents.map((c) => c.id),
      contents,
      content_type: 'product',
      num_items: contents.reduce((sum, c) => sum + c.quantity, 0) || 1,
      value: Number(total) || 0,
      currency: 'INR',
      order_id: orderId || undefined,
    },
    orderId ? { eventID: String(orderId) } : undefined
  );
}
