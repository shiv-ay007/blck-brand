import Product from "../models/product.model.js";
import ComboPair from "../models/comboPair.model.js";
import BundleCombo from "../models/bundleCombo.model.js";

const DEFAULT_SHOPFLO_BASE_URL = "https://api.shopflo.co";

const slugifySize = (size = "One Size") =>
  String(size || "One Size")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "") || "one_size";

export function buildShopfloVariantId(itemType, itemId, size = "One Size") {
  if (itemType === "comboPair") return `var_combo_${itemId}`;
  if (itemType === "bundleCombo") return `var_bundle_${itemId}`;
  return `var_${itemId}__${slugifySize(size)}`;
}

export function parseShopfloVariantId(variantId = "") {
  const raw = String(variantId || "").trim();
  if (raw.startsWith("var_combo_")) {
    return { itemType: "comboPair", itemId: raw.slice("var_combo_".length), size: "One Size" };
  }
  if (raw.startsWith("var_bundle_")) {
    return { itemType: "bundleCombo", itemId: raw.slice("var_bundle_".length), size: "One Size" };
  }
  if (raw.startsWith("var_")) {
    const rest = raw.slice("var_".length);
    const sepIdx = rest.indexOf("__");
    if (sepIdx > 0) {
      return {
        itemType: "product",
        itemId: rest.slice(0, sepIdx),
        sizeSlug: rest.slice(sepIdx + 2),
      };
    }
    return { itemType: "product", itemId: rest, sizeSlug: "" };
  }
  return { itemType: "unknown", itemId: raw, sizeSlug: "" };
}

export function getShopfloConfig() {
  const baseUrl = (process.env.SHOPFLO_BASE_URL || DEFAULT_SHOPFLO_BASE_URL)
    .trim()
    .replace(/\/+$/, "");
  const mid = (process.env.SHOPFLO_MID || "").trim();
  const apiKey = (process.env.SHOPFLO_API_KEY || "").trim();
  const enabled =
    String(process.env.SHOPFLO_CHECKOUT_ENABLED || "false").toLowerCase() === "true";
  const storefrontUrl = (process.env.STOREFRONT_URL || "https://blckofficial.com")
    .trim()
    .replace(/\/+$/, "");

  const isConfigured = Boolean(apiKey && !apiKey.toLowerCase().includes("your_"));

  return {
    baseUrl,
    mid,
    apiKey,
    enabled,
    storefrontUrl,
    isConfigured,
  };
}

async function shopfloRequest(path, { method = "GET", body } = {}) {
  const cfg = getShopfloConfig();
  if (!cfg.isConfigured) {
    throw new Error("SHOPFLO_API_KEY is not configured");
  }

  const response = await fetch(`${cfg.baseUrl}${path}`, {
    method,
    headers: {
      Authorization: cfg.apiKey,
      "Content-Type": "application/json",
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    signal: AbortSignal.timeout(20000),
  });

  const rawText = await response.text();
  let parsed = null;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    parsed = { raw: rawText };
  }

  if (!response.ok || parsed?.success === false) {
    const err = new Error(
      parsed?.message || parsed?.error || `Shopflo API error (${response.status})`
    );
    err.status = response.status;
    err.payload = parsed;
    throw err;
  }

  return parsed;
}

async function upsertCatalogProduct({ productId, name, description, productType, status, variants, imageUrl }) {
  const prodBody = {
    product_id: productId,
    name,
    description: description || name,
    product_type: productType || "Socks",
    vendor: "BLCK",
    status: status || "ACTIVE",
  };

  let existingProduct = null;
  try {
    const existingRes = await shopfloRequest(
      `/ce/api/v1/external/catalog/products/${encodeURIComponent(productId)}`,
      { method: "GET" }
    );
    existingProduct = existingRes?.data || null;
  } catch {
    existingProduct = null;
  }

  if (existingProduct) {
    await shopfloRequest(
      `/ce/api/v1/external/catalog/products/${encodeURIComponent(productId)}`,
      {
        method: "PATCH",
        body: {
          name: prodBody.name,
          description: prodBody.description,
          product_type: prodBody.product_type,
          status: prodBody.status,
        },
      }
    );
  } else {
    try {
      await shopfloRequest("/ce/api/v1/external/catalog/products", {
        method: "POST",
        body: prodBody,
      });
    } catch (err) {
      if (err.status === 409 || /exist|duplicate|already/i.test(err.message || "")) {
        await shopfloRequest(
          `/ce/api/v1/external/catalog/products/${encodeURIComponent(productId)}`,
          {
            method: "PATCH",
            body: {
              name: prodBody.name,
              description: prodBody.description,
              product_type: prodBody.product_type,
              status: prodBody.status,
            },
          }
        );
      } else {
        throw err;
      }
    }
  }

  if (Array.isArray(variants) && variants.length > 0) {
    const existingVariantIds = new Set(
      (existingProduct?.variants || []).map((v) => String(v?.variant_id || ""))
    );
    const toCreate = variants.filter((v) => !existingVariantIds.has(v.variant_id));
    const toUpdate = variants.filter((v) => existingVariantIds.has(v.variant_id));

    if (toCreate.length > 0) {
      await shopfloRequest(
        `/ce/api/v1/external/catalog/products/${encodeURIComponent(productId)}/variants/bulk`,
        {
          method: "POST",
          body: toCreate,
        }
      );
    }

    for (const v of toUpdate) {
      await shopfloRequest(
        `/ce/api/v1/external/catalog/products/${encodeURIComponent(productId)}/variants/${encodeURIComponent(v.variant_id)}`,
        {
          method: "PATCH",
          body: v,
        }
      );
    }
  }

  if (imageUrl && /^https?:\/\//i.test(imageUrl)) {
    const existingImages = existingProduct?.images || [];
    const alreadyHasImage = existingImages.some(
      (img) => String(img?.src || img?.image_source || "").trim() === imageUrl.trim()
    );
    if (!alreadyHasImage) {
      try {
        await shopfloRequest(
          `/ce/api/v1/external/catalog/products/${encodeURIComponent(productId)}/images`,
          {
            method: "POST",
            body: {
              image_source: imageUrl,
              alt: name || "BLCK Socks",
              width: 1000,
              height: 1000,
              is_primary: existingImages.length === 0,
              linked_variant_ids: (variants || []).map((v) => v.variant_id),
            },
          }
        );
      } catch (imgErr) {
        console.warn("[Shopflo] Image sync skipped for", productId, imgErr.message);
      }
    }
  }

  // Attach product + variants to the default Pan-India shipping profile
  try {
    const variantIds = (variants || []).map((v) => v.variant_id).filter(Boolean);
    if (variantIds.length > 0) {
      await shopfloRequest(
        "/pe/api/v2/delivery-profile/blck_default_shipping/add-products",
        {
          method: "PUT",
          body: {
            product_ids: [productId],
            variant_ids: variantIds,
          },
        }
      );
    }
  } catch (dpErr) {
    console.warn("[Shopflo] Delivery profile attach skipped for", productId, dpErr.message);
  }
}

export async function syncSingleItemToShopflo(itemDoc, itemType) {
  const cfg = getShopfloConfig();
  if (!cfg.isConfigured || !itemDoc?._id) return null;

  if (itemType === "comboPair" || itemType === "bundleCombo") {
    const prefix = itemType === "comboPair" ? "combo" : "bundle";
    const productId = `${prefix}_${itemDoc._id}`;
    const variantId = buildShopfloVariantId(itemType, itemDoc._id, "One Size");
    const salePaise = Math.max(100, Math.round(Number(itemDoc.salePrice || 0) * 100));
    const comparePaise = Math.max(
      salePaise,
      Math.round(Number(itemDoc.comparePrice || itemDoc.salePrice || 0) * 100)
    );
    const imageUrl = itemDoc.products?.[0]?.image?.url || "";

    await upsertCatalogProduct({
      productId,
      name: itemDoc.name,
      description: itemDoc.subtitle || itemDoc.description || itemDoc.name,
      productType: itemType === "comboPair" ? "3-Pair Combo" : "Bundle Combo",
      status: itemDoc.isActive && !itemDoc.isDeleted ? "ACTIVE" : "ARCHIVED",
      imageUrl,
      variants: [
        {
          variant_id: variantId,
          name: "One Size",
          sku: `${prefix.toUpperCase()}-${String(itemDoc._id).slice(-6).toUpperCase()}`,
          original_price: comparePaise,
          current_price: salePaise,
          currency: "INR",
          inventory_quantity: 250,
          requires_shipping: true,
          taxable: true,
        },
      ],
    });
    return { productId, variantId };
  }

  const productId = `prod_${itemDoc._id}`;
  const sizes =
    Array.isArray(itemDoc.sizes) && itemDoc.sizes.length > 0 ? itemDoc.sizes : ["One Size"];
  const pricePaise = Math.max(100, Math.round(Number(itemDoc.price || 0) * 100));
  const comparePaise = Math.max(
    pricePaise,
    Math.round(Number(itemDoc.compareAt || itemDoc.price || 0) * 100)
  );
  const stock = Math.max(0, Number(itemDoc.stock ?? 25));

  const variants = sizes.map((sz) => ({
    variant_id: buildShopfloVariantId("product", itemDoc._id, sz),
    name: String(sz),
    sku: `${itemDoc.skuCode || String(itemDoc._id).slice(-6)}-${slugifySize(sz)}`.toUpperCase(),
    original_price: comparePaise,
    current_price: pricePaise,
    currency: "INR",
    inventory_quantity: stock,
    requires_shipping: true,
    taxable: true,
  }));

  await upsertCatalogProduct({
    productId,
    name: itemDoc.name,
    description: itemDoc.subName || itemDoc.name,
    productType: itemDoc.category?.name || "Socks",
    status: itemDoc.isActive && !itemDoc.isDeleted ? "ACTIVE" : "ARCHIVED",
    imageUrl: itemDoc.image?.url || "",
    variants,
  });

  return { productId, variants: variants.map((v) => v.variant_id) };
}

export async function ensureDefaultShippingProfile() {
  try {
    const existing = await shopfloRequest("/pe/api/v2/delivery-profile", { method: "GET" });
    const profiles = Array.isArray(existing?.data) ? existing.data : [];
    if (profiles.length > 0) return profiles[0];

    await shopfloRequest("/pe/api/v2/delivery-profile", {
      method: "POST",
      body: {
        delivery_profile_id: "blck_default_shipping",
        name: "BLCK Free Pan-India Delivery",
        is_default: true,
        platform: "CUSTOM",
        is_active: true,
      },
    });

    await shopfloRequest("/pe/api/v2/delivery-profile/blck_default_shipping/shipping-zone", {
      method: "POST",
      body: {
        shipping_zone_id: "blck_india_zone",
        name: "India Pan-India",
        is_active: true,
        platform: "CUSTOM",
        countries: [{ country_code: "IN", name: "India", provinces: [] }],
        rates: [
          {
            shipping_rate_id: "blck_free_shipping",
            name: "Free Pan-India Express Shipping",
            price: 0,
            min_order_subtotal: 0,
            cod_enabled: false,
            cod_extra_charges: 0,
          },
        ],
      },
    });
    return { delivery_profile_id: "blck_default_shipping" };
  } catch (err) {
    console.warn("[Shopflo] Default shipping profile check skipped:", err.message);
    return null;
  }
}

export async function syncFullCatalogToShopflo() {
  await ensureDefaultShippingProfile();
  const [products, combos, bundles] = await Promise.all([
    Product.find({ isDeleted: false, isActive: true }).populate("category", "name").lean(),
    ComboPair.find({ isDeleted: false, isActive: true })
      .populate("products", "image name")
      .lean(),
    BundleCombo.find({ isDeleted: false, isActive: true })
      .populate("products", "image name")
      .lean(),
  ]);

  let synced = 0;
  const failures = [];

  for (const prod of products) {
    try {
      await syncSingleItemToShopflo(prod, "product");
      synced += 1;
    } catch (err) {
      failures.push({ id: String(prod._id), name: prod.name, error: err.message });
    }
  }

  for (const combo of combos) {
    try {
      await syncSingleItemToShopflo(combo, "comboPair");
      synced += 1;
    } catch (err) {
      failures.push({ id: String(combo._id), name: combo.name, error: err.message });
    }
  }

  for (const bundle of bundles) {
    try {
      await syncSingleItemToShopflo(bundle, "bundleCombo");
      synced += 1;
    } catch (err) {
      failures.push({ id: String(bundle._id), name: bundle.name, error: err.message });
    }
  }

  return {
    total: products.length + combos.length + bundles.length,
    synced,
    failed: failures.length,
    failures,
  };
}

export async function createShopfloCheckoutToken({
  items = [],
  noteAttributes = [],
  couponCode = "",
  backUrl = "",
}) {
  const cfg = getShopfloConfig();
  if (!cfg.isConfigured) {
    throw new Error("SHOPFLO_API_KEY is not configured");
  }

  // Shopflo's Cloudflare WAF blocks http://localhost URLs with 403 in back_url
  const isSafeHttpsBackUrl =
    typeof backUrl === "string" &&
    /^https:\/\/(?!localhost|127\.0\.0\.1)/i.test(backUrl.trim());

  const payload = {
    items,
    success_url: `${cfg.storefrontUrl}/order-success/{platform_order_id}`,
    back_url: isSafeHttpsBackUrl ? backUrl.trim() : `${cfg.storefrontUrl}/cart`,
  };

  if (Array.isArray(noteAttributes) && noteAttributes.length > 0) {
    payload.note_attributes = noteAttributes
      .filter((a) => a && a.name && a.value !== undefined && a.value !== "")
      .map((a) => ({ name: String(a.name), value: String(a.value) }));
  }

  if (couponCode?.trim()) {
    payload.discounts = [{ type: "CODE", code: couponCode.trim().toUpperCase() }];
  }

  const result = await shopfloRequest("/kratos/api/v2/token", {
    method: "POST",
    body: payload,
  });

  const data = result?.data || result || {};
  const tokenId = data.token_id || data.tokenId || "";
  const checkoutUrl =
    data.checkout_url ||
    data.checkoutUrl ||
    (tokenId ? `https://checkout.shopflo.co/stable/?tokenId=${encodeURIComponent(tokenId)}` : "");

  if (!checkoutUrl) {
    throw new Error("Shopflo did not return a checkout URL");
  }

  return {
    tokenId,
    checkoutUrl,
    applicationId: data.application_id || "",
    raw: data,
  };
}
