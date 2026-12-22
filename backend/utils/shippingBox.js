export const DEFAULT_SHIPPING_BOX = {
  lengthCm: 25,
  widthCm: 15,
  heightCm: 10,
};

export const DEFAULT_WEIGHT_BY_TYPE = {
  product: 100,
  comboPair: 200,
  bundleCombo: 500,
};

export function toPositiveNumber(value, fallback, min = 1) {
  if (value === undefined || value === null || value === "") return fallback;
  const num = Number(value);
  if (!Number.isFinite(num) || num < min) return fallback;
  return Math.round(num * 100) / 100;
}

export function normalizeBoxDimensions(raw, fallback = DEFAULT_SHIPPING_BOX) {
  let source = raw;
  if (typeof raw === "string") {
    try {
      source = JSON.parse(raw);
    } catch {
      source = {};
    }
  }
  const obj = source && typeof source === "object" ? source : {};
  return {
    lengthCm: toPositiveNumber(
      obj.lengthCm ?? obj.length ?? obj.shipment_length,
      fallback.lengthCm,
      1
    ),
    widthCm: toPositiveNumber(
      obj.widthCm ?? obj.width ?? obj.shipment_width,
      fallback.widthCm,
      1
    ),
    heightCm: toPositiveNumber(
      obj.heightCm ?? obj.height ?? obj.shipment_height,
      fallback.heightCm,
      1
    ),
  };
}

export function parseShippingSpecs(
  body = {},
  defaultWeight = DEFAULT_WEIGHT_BY_TYPE.product,
  fallbackBox = DEFAULT_SHIPPING_BOX
) {
  let parsedNested = body.shippingDimensions;
  if (typeof parsedNested === "string") {
    try {
      parsedNested = JSON.parse(parsedNested);
    } catch {
      parsedNested = {};
    }
  }
  const nested = parsedNested && typeof parsedNested === "object" ? parsedNested : {};

  const shippingDimensions = normalizeBoxDimensions(
    {
      lengthCm: body.lengthCm ?? body.boxLength ?? nested.lengthCm,
      widthCm: body.widthCm ?? body.boxWidth ?? nested.widthCm,
      heightCm: body.heightCm ?? body.boxHeight ?? nested.heightCm,
    },
    fallbackBox
  );

  const weightGrams = toPositiveNumber(
    body.weightGrams ?? body.weight,
    defaultWeight,
    10
  );

  return { shippingDimensions, weightGrams };
}

export function computeOrderPackaging(items = []) {
  if (!Array.isArray(items) || items.length === 0) {
    return {
      totalWeightGrams: 100,
      shippingDimensions: { ...DEFAULT_SHIPPING_BOX },
    };
  }

  let totalWeightGrams = 0;
  let maxLength = 0;
  let maxWidth = 0;
  let totalHeight = 0;

  for (const item of items) {
    const qty = Math.max(1, Number(item.qty) || 1);
    const dims = normalizeBoxDimensions(item.shippingDimensions, DEFAULT_SHIPPING_BOX);
    const lineWeight = Number(item.weightGrams) || (DEFAULT_WEIGHT_BY_TYPE[item.itemType] || 100) * qty;

    totalWeightGrams += lineWeight;
    maxLength = Math.max(maxLength, dims.lengthCm);
    maxWidth = Math.max(maxWidth, dims.widthCm);
    totalHeight += dims.heightCm * qty;
  }

  return {
    totalWeightGrams: Math.max(100, Math.round(totalWeightGrams)),
    shippingDimensions: {
      lengthCm: Math.max(1, maxLength || DEFAULT_SHIPPING_BOX.lengthCm),
      widthCm: Math.max(1, maxWidth || DEFAULT_SHIPPING_BOX.widthCm),
      heightCm: Math.max(1, Math.round(totalHeight * 100) / 100 || DEFAULT_SHIPPING_BOX.heightCm),
    },
  };
}
