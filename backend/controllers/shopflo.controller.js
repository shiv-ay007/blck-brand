import mongoose from "mongoose";
import Order from "../models/order.model.js";
import Customer from "../models/customer.model.js";
import Product from "../models/product.model.js";
import ComboPair from "../models/comboPair.model.js";
import BundleCombo from "../models/bundleCombo.model.js";
import { ensurePaymentRecord } from "../services/payment-record.service.js";
import {
  DEFAULT_SHIPPING_BOX,
  DEFAULT_WEIGHT_BY_TYPE,
  computeOrderPackaging,
  normalizeBoxDimensions,
} from "../utils/shippingBox.js";
import {
  buildShopfloVariantId,
  createShopfloCheckoutToken,
  getShopfloConfig,
  parseShopfloVariantId,
  syncFullCatalogToShopflo,
  syncSingleItemToShopflo,
} from "../services/shopflo.service.js";
import { resolveAuthoritativeItems } from "./order.controller.js";
import {
  sendAdminNewOrderAlert,
  sendOrderConfirmationEmail,
} from "../services/email.service.js";
import { sendOrderConfirmedWhatsApp } from "../services/aisensy.service.js";
import { markCustomerCartsRecovered } from "./whatsapp.controller.js";

const syncedVariantCache = new Set();

const normalizePhone10 = (phone = "") => String(phone || "").replace(/\D/g, "").slice(-10);

const getNoteAttrValue = (noteAttributes = [], key) => {
  if (!Array.isArray(noteAttributes)) return "";
  const hit = noteAttributes.find(
    (entry) => String(entry?.name || "").trim().toLowerCase() === String(key).toLowerCase()
  );
  return hit?.value !== undefined && hit?.value !== null ? String(hit.value) : "";
};

// GET /api/orders/checkout/mode (Public)
export const getCheckoutMode = (_req, res) => {
  const cfg = getShopfloConfig();
  return res.status(200).json({
    success: true,
    data: {
      shopfloEnabled: cfg.enabled && cfg.isConfigured,
    },
  });
};

// POST /api/orders/checkout/shopflo-session (Public Storefront)
export const createShopfloSession = async (req, res) => {
  try {
    const cfg = getShopfloConfig();
    if (!cfg.enabled || !cfg.isConfigured) {
      return res.status(400).json({
        success: false,
        message: "Shopflo Smart Checkout is not enabled",
      });
    }

    const { items: rawItems, noteAttributes = [], couponCode = "", backUrl = "" } = req.body || {};
    const { items } = await resolveAuthoritativeItems(rawItems);

    const shopfloItems = [];
    const customPicksPayload = [];
    const fallbackCartSummary = [];

    for (const line of items) {
      const variantId = buildShopfloVariantId(line.itemType, line.itemId, line.size);
      const cacheKey = `${variantId}:${line.unitPrice}:${line.name}`;

      if (!syncedVariantCache.has(cacheKey)) {
        try {
          let doc = null;
          if (line.itemType === "comboPair") {
            doc = await ComboPair.findById(line.itemId).populate("products", "image name").lean();
          } else if (line.itemType === "bundleCombo") {
            doc = await BundleCombo.findById(line.itemId).populate("products", "image name").lean();
          } else {
            doc = await Product.findById(line.itemId).populate("category", "name").lean();
          }
          if (doc) {
            await syncSingleItemToShopflo(doc, line.itemType);
            syncedVariantCache.add(cacheKey);
          }
        } catch (syncErr) {
          console.warn("[Shopflo] On-demand catalog sync skipped:", syncErr.message);
        }
      }

      const rawRow = Array.isArray(rawItems)
        ? rawItems.find((r) => String(r?.id || r?.itemId || "") === String(line.itemId))
        : null;

      const selectedProductIds =
        Array.isArray(line.selectedItems) && line.selectedItems.length > 0
          ? line.selectedItems.flatMap((sub) =>
              Array.from({ length: Number(sub.qty) || 1 }, () => String(sub.productId))
            )
          : Array.isArray(rawRow?.selectedProductIds)
            ? rawRow.selectedProductIds.map(String)
            : [];

      if (line.itemType === "comboPair" && selectedProductIds.length === 3) {
        customPicksPayload.push({
          variantId,
          itemId: line.itemId,
          selectedProductIds,
        });
      }

      fallbackCartSummary.push({
        variantId,
        id: line.itemId,
        itemType: line.itemType,
        size: line.size,
        qty: line.qty,
        ...(selectedProductIds.length ? { selectedProductIds } : {}),
      });

      const properties =
        Array.isArray(line.selectedItems) && line.selectedItems.length > 0
          ? {
              "Selected Socks": line.selectedItems
                .map((s) => (s.qty > 1 ? `${s.name} x${s.qty}` : s.name))
                .join(" + "),
            }
          : undefined;

      shopfloItems.push({
        id: variantId,
        quantity: line.qty,
        price: Math.max(100, Math.round(Number(line.unitPrice || 0) * 100)),
        product_name: line.name,
        variant_name: line.size || "One Size",
        ...(line.image && /^https?:\/\//i.test(line.image) ? { image: line.image } : {}),
        ...(properties ? { properties } : {}),
      });
    }

    const mergedAttributes = [
      ...(Array.isArray(noteAttributes) ? noteAttributes : []),
      ...(customPicksPayload.length
        ? [{ name: "blck_custom_picks", value: JSON.stringify(customPicksPayload) }]
        : []),
      { name: "blck_cart_items", value: JSON.stringify(fallbackCartSummary) },
    ];

    const session = await createShopfloCheckoutToken({
      items: shopfloItems,
      noteAttributes: mergedAttributes,
      couponCode,
      backUrl,
    });

    return res.status(200).json({
      success: true,
      data: session,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message || "Could not start Shopflo checkout",
    });
  }
};

// POST /api/webhooks/shopflo/order (Open Webhook - No Auth Header Required)
export const handleShopfloOrderWebhook = async (req, res) => {
  try {
    let bodyPayload = req.body;
    if (Buffer.isBuffer(bodyPayload)) {
      bodyPayload = JSON.parse(bodyPayload.toString("utf8") || "{}");
    } else if (typeof bodyPayload === "string") {
      bodyPayload = JSON.parse(bodyPayload || "{}");
    }

    const sfOrder = bodyPayload?.order || bodyPayload;
    if (!sfOrder || (!sfOrder.id && !Array.isArray(sfOrder.line_items))) {
      return res.status(400).json({
        success: false,
        message: "Invalid Shopflo order payload",
      });
    }

    const cfg = getShopfloConfig();
    const noteAttrs = Array.isArray(sfOrder.note_attributes) ? sfOrder.note_attributes : [];
    const shopfloOrderId = String(sfOrder.id || "");
    const checkoutId = getNoteAttrValue(noteAttrs, "checkout_id");
    const checkoutToken = getNoteAttrValue(noteAttrs, "checkout_token");
    const sessionId = getNoteAttrValue(noteAttrs, "session_id");

    // Idempotency check
    const dupConds = [];
    if (shopfloOrderId) dupConds.push({ "shopflo.orderId": shopfloOrderId });
    if (checkoutId) dupConds.push({ "shopflo.checkoutId": checkoutId });
    if (dupConds.length > 0) {
      const existing = await Order.findOne({ $or: dupConds }).lean();
      if (existing) {
        return res.status(200).json({
          success_url: `${cfg.storefrontUrl}/order-success/${existing.orderNumber}`,
          platform_order_id: existing.orderNumber,
        });
      }
    }

    const addr = sfOrder.shipping_address || {};
    const fullName = String(addr.name || "").trim() || "BLCK Customer";
    const nameParts = fullName.split(/\s+/);
    const firstName = nameParts[0] || "BLCK";
    const lastName = nameParts.slice(1).join(" ") || "Customer";
    const rawEmail = String(sfOrder.email || "").trim().toLowerCase();
    const rawPhone = String(sfOrder.phone || addr.phone || "").trim();
    const cleanPhone = normalizePhone10(rawPhone);
    const customerEmail =
      rawEmail || (cleanPhone ? `customer.${cleanPhone}@blckofficial.com` : `shopflo.${Date.now()}@blckofficial.com`);

    const shippingAddrObj = {
      label: "Home",
      pincode: String(addr.zip || addr.pincode || "110001").trim() || "110001",
      city: String(addr.city || "New Delhi").trim() || "New Delhi",
      state: String(addr.province || addr.state || "Delhi").trim() || "Delhi",
      address: String(addr.address1 || "Address provided on Shopflo").trim() || "Address provided on Shopflo",
      apartment: String(addr.address2 || "").trim(),
      country: String(addr.country || "India").trim() || "India",
    };

    // Find or create customer
    let customer = await Customer.findOne({
      $or: [
        ...(rawEmail ? [{ email: rawEmail }] : []),
        ...(cleanPhone.length === 10 ? [{ phone: new RegExp(`${cleanPhone}$`) }] : []),
      ],
    });

    if (!customer) {
      customer = await Customer.create({
        firstName,
        lastName,
        email: customerEmail,
        phone: rawPhone || cleanPhone || "0000000000",
        shippingAddresses: [{ ...shippingAddrObj, isDefault: true }],
        isActive: true,
        activeBuyer: true,
      });
    } else {
      const hasDupAddr = (customer.shippingAddresses || []).some(
        (a) =>
          a.pincode === shippingAddrObj.pincode &&
          a.address?.toLowerCase() === shippingAddrObj.address.toLowerCase()
      );
      if (!hasDupAddr) {
        customer.shippingAddresses.push({
          ...shippingAddrObj,
          isDefault: customer.shippingAddresses.length === 0,
        });
      }
      if (rawPhone && !customer.phone) customer.phone = rawPhone;
      await customer.save();
    }

    // Recover custom 3-pair combo picks & fallback item metadata from note_attributes
    let customPicksList = [];
    let fallbackCartList = [];
    try {
      const rawPicks = getNoteAttrValue(noteAttrs, "blck_custom_picks");
      if (rawPicks) customPicksList = JSON.parse(rawPicks);
    } catch {
      customPicksList = [];
    }
    try {
      const rawFallback = getNoteAttrValue(noteAttrs, "blck_cart_items");
      if (rawFallback) fallbackCartList = JSON.parse(rawFallback);
    } catch {
      fallbackCartList = [];
    }

    // Map Shopflo line_items to authoritative cart items for resolution
    const rawItemsForResolve = (sfOrder.line_items || []).map((li, idx) => {
      const parsedVar = parseShopfloVariantId(li.variant_id || li.id || "");
      const fallbackEntry =
        fallbackCartList.find(
          (f) => f.variantId === String(li.variant_id || "") || f.id === parsedVar.itemId
        ) || fallbackCartList[idx];

      const picksEntry = customPicksList.find(
        (p) =>
          p.variantId === String(li.variant_id || "") ||
          p.itemId === (fallbackEntry?.id || parsedVar.itemId)
      );

      const resolvedId =
        mongoose.Types.ObjectId.isValid(parsedVar.itemId)
          ? parsedVar.itemId
          : fallbackEntry?.id || String(li.variant_id || li.product_id || "");

      return {
        id: resolvedId,
        qty: Math.max(1, Number(li.quantity) || 1),
        size: fallbackEntry?.size || parsedVar.sizeSlug || parsedVar.size || "One Size",
        name: li.name || li.title || "BLCK Item",
        unitPrice: Number(li.price || 0),
        category: parsedVar.itemType === "comboPair" ? "3-PAIR COMBO" : parsedVar.itemType === "bundleCombo" ? "BUNDLE" : "",
        ...(picksEntry?.selectedProductIds?.length
          ? { selectedProductIds: picksEntry.selectedProductIds }
          : fallbackEntry?.selectedProductIds?.length
            ? { selectedProductIds: fallbackEntry.selectedProductIds }
            : {}),
      };
    });

    const { items, subtotal: computedSubtotal, totalWeightGrams, shippingDimensions } =
      await resolveAuthoritativeItems(rawItemsForResolve);

    const shippingFee = Array.isArray(sfOrder.shipping_lines)
      ? sfOrder.shipping_lines.reduce((sum, s) => sum + (Number(s?.price) || 0), 0)
      : 0;
    const subtotal = Number(sfOrder.subtotal_price) > 0 ? Number(sfOrder.subtotal_price) : computedSubtotal;
    const total = Number(sfOrder.total_price) > 0 ? Number(sfOrder.total_price) : subtotal + shippingFee;
    const discountAmount = Math.max(0, subtotal + shippingFee - total);

    const gateway = String(sfOrder.gateway || "Shopflo").trim() || "Shopflo";
    const finStatus = String(sfOrder.financial_status || "").toLowerCase();
    const hasSuccessTxn = (sfOrder.transactions || []).some(
      (t) => String(t?.status || "").toLowerCase() === "success" && String(t?.kind || "").toLowerCase() === "sale"
    );
    const isCod = /cod|cash/i.test(gateway) || (finStatus === "pending" && !hasSuccessTxn);
    const paymentStatus = isCod ? "COD" : "Paid";
    const paymentMethod = isCod ? "Cash on Delivery (Shopflo)" : `Shopflo (${gateway})`;

    const uniqueTxnId = `sf_${shopfloOrderId || checkoutId || Date.now()}`;
    const order = await Order.create({
      customer: customer._id,
      customerSnapshot: {
        firstName: customer.firstName || firstName,
        lastName: customer.lastName || lastName,
        name: fullName,
        email: customerEmail,
        phone: rawPhone || customer.phone || "",
      },
      shippingAddress: shippingAddrObj,
      items,
      totalWeightGrams: Math.max(100, totalWeightGrams),
      shippingDimensions: shippingDimensions || DEFAULT_SHIPPING_BOX,
      pricing: {
        subtotal,
        discountCode: null,
        discountAmount,
        shippingFee,
        total,
      },
      payment: {
        gateway: "Shopflo",
        status: paymentStatus,
        razorpayOrderId: shopfloOrderId || uniqueTxnId,
        razorpayPaymentId: uniqueTxnId,
        razorpaySignature: "",
        method: paymentMethod,
        paidAt: new Date(),
        isDummyMode: false,
      },
      shopflo: {
        orderId: shopfloOrderId,
        checkoutId,
        checkoutToken,
        sessionId,
        gateway,
        noteAttributes: noteAttrs,
      },
      orderStatus: "Confirmed",
      delhivery: {
        isShipped: false,
        awb: "",
        courierName: "Delhivery",
        status: "Pending Dispatch",
        trackingHistory: [
          {
            status: "Order Confirmed",
            location: "BLCK Studio",
            remarks: `Order received via Shopflo (${paymentMethod}). Preparing for dispatch.`,
            timestamp: new Date(),
          },
        ],
      },
    });

    await ensurePaymentRecord(order);

    const stockUpdates = [
      Customer.findByIdAndUpdate(customer._id, {
        $inc: { totalOrders: 1, totalSpent: total },
        $set: { lastOrderAt: new Date(), activeBuyer: true },
      }),
    ];

    for (const line of items) {
      if (line.itemType === "product" && mongoose.Types.ObjectId.isValid(line.itemId)) {
        stockUpdates.push(
          Product.findOneAndUpdate(
            { _id: line.itemId, stock: { $gte: line.qty } },
            { $inc: { stock: -line.qty } }
          )
        );
      } else if (Array.isArray(line.selectedItems) && line.selectedItems.length > 0) {
        for (const sub of line.selectedItems) {
          const decQty = (Number(sub.qty) || 1) * line.qty;
          if (mongoose.Types.ObjectId.isValid(sub.productId) && decQty > 0) {
            stockUpdates.push(
              Product.findOneAndUpdate(
                { _id: sub.productId, stock: { $gte: decQty } },
                { $inc: { stock: -decQty } }
              )
            );
          }
        }
      }
    }

    await Promise.all(stockUpdates);

    markCustomerCartsRecovered({
      customerId: customer._id,
      phone: customer.phone || rawPhone,
      orderNumber: order.orderNumber,
    }).catch(() => {});

    sendOrderConfirmationEmail(order).catch((e) =>
      console.warn("[Mail] Shopflo order confirmation failed:", e.message)
    );
    sendAdminNewOrderAlert(order).catch((e) =>
      console.warn("[Mail] Shopflo admin alert failed:", e.message)
    );
    sendOrderConfirmedWhatsApp(order).catch((e) =>
      console.warn("[AiSensy] Shopflo order WhatsApp failed:", e.message)
    );

    return res.status(200).json({
      success_url: `${cfg.storefrontUrl}/order-success/${order.orderNumber}`,
      platform_order_id: order.orderNumber,
    });
  } catch (error) {
    console.error("[Shopflo Webhook Error]:", error.message);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to process Shopflo order webhook",
    });
  }
};

// GET /api/orders/public-summary/:orderNumber (Public - Non-PII order confirmation lookup)
export const getPublicOrderSummary = async (req, res) => {
  try {
    const orderNumber = String(req.params.orderNumber || "").trim();
    if (!orderNumber) {
      return res.status(400).json({ success: false, message: "Order number is required" });
    }

    const order = await Order.findOne({ orderNumber }).lean();
    if (!order) {
      return res.status(404).json({ success: false, message: "Order not found" });
    }

    const count = (order.items || []).reduce((s, it) => s + (Number(it.qty) || 1), 0);

    return res.status(200).json({
      success: true,
      data: {
        id: order.orderNumber,
        orderId: order._id,
        name: order.customerSnapshot?.firstName || "Customer",
        subtotal: order.pricing?.total ?? 0,
        originalSubtotal: order.pricing?.subtotal ?? 0,
        shippingFee: order.pricing?.shippingFee ?? 0,
        discountCode: order.pricing?.discountCode || null,
        discountAmount: order.pricing?.discountAmount || 0,
        count,
        totalWeightGrams: order.totalWeightGrams || 100,
        paymentMethod: order.payment?.method || "Shopflo",
        paymentStatus: order.payment?.status || "Paid",
        razorpayPaymentId: order.payment?.razorpayPaymentId || order.shopflo?.orderId || "Verified",
        city: order.shippingAddress?.city || "",
        state: order.shippingAddress?.state || "",
        pincode: order.shippingAddress?.pincode || "",
        items: (order.items || []).map((i) => ({
          id: i.itemId,
          name: i.name,
          qty: i.qty,
          unitPrice: i.unitPrice,
        })),
      },
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// POST /api/orders/shopflo/sync-catalog (Admin Protected)
export const syncShopfloCatalogAdmin = async (_req, res) => {
  try {
    const result = await syncFullCatalogToShopflo();
    return res.status(200).json({
      success: true,
      message: `Synced ${result.synced} / ${result.total} items to Shopflo`,
      data: result,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Shopflo catalog sync failed",
    });
  }
};
