import { trackInitiateCheckout } from './metaPixel.js';
import { showSweetToast } from './sweetToast.jsx';
import { getStoredUtmNoteAttributes } from './utmTracking.js';

export function buildShopfloOrderItemsPayload(lines = []) {
  return (lines || []).map((line) => ({
    id: line.id,
    qty: line.qty,
    size: line.size || 'Free Size',
    name: line.product?.name,
    category: line.product?.category,
    unitPrice: Number(line.product?.samplePrice ?? line.product?.price ?? 0),
    image: line.product?.image,
    ...(Array.isArray(line.product?.selectedProductIds) &&
    line.product.selectedProductIds.length
      ? { selectedProductIds: line.product.selectedProductIds }
      : {}),
  }));
}

export async function launchShopfloCheckout({
  lines = [],
  couponCode = '',
  createShopfloSession,
  backUrl,
  total = 0,
  itemCount = 1,
}) {
  const itemsPayload = buildShopfloOrderItemsPayload(lines);
  if (!itemsPayload.length) return false;

  const noteAttributes = getStoredUtmNoteAttributes();
  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://blckofficial.com';
  const resolvedBackUrl = backUrl || `${origin}/cart`;

  trackInitiateCheckout({
    items: itemsPayload,
    total,
    numItems: itemCount,
  });

  try {
    const res = await createShopfloSession({
      items: itemsPayload,
      noteAttributes,
      couponCode: couponCode || '',
      backUrl: resolvedBackUrl,
    }).unwrap();

    const checkoutUrl = res?.data?.checkoutUrl;
    if (!checkoutUrl) {
      throw new Error('Shopflo checkout URL was not returned');
    }

    if (window.Shopflo && window.Shopflo.openFloCheckout) {
      window.Shopflo.openFloCheckout(checkoutUrl);
    } else {
      window.location.href = checkoutUrl;
    }
    return true;
  } catch (err) {
    showSweetToast({
      image: lines[0]?.product?.image,
      badge: 'Checkout Error',
      title: err?.data?.message || err?.message || 'Unable to launch checkout',
      subtitle: 'Please try again',
      variant: 'wishlist-remove',
    });
    return false;
  }
}
