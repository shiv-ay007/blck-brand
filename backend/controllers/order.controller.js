import mongoose from "mongoose";
import Order from "../models/order.model.js";
import Customer from "../models/customer.model.js";
import Product from "../models/product.model.js";
import ComboPair from "../models/comboPair.model.js";
import BundleCombo from "../models/bundleCombo.model.js";
import Discount from "../models/discount.model.js";
import { evaluateDiscountForSubtotal } from "./discount.controller.js";
import {
  computeRazorpaySignature,
  createRazorpayOrder,
  verifyRazorpaySignature,
} from "../services/razorpay.service.js";
import {
  createDelhiveryShipment,
  getDelhiveryConfig,
  trackDelhiveryShipment,
} from "../services/delhivery.service.js";
import { ensurePaymentRecord } from "../services/payment-record.service.js";
import {
  sendAdminNewOrderAlert,
  sendOrderConfirmationEmail,
  sendOrderShippedEmail,
} from "../services/email.service.js";
import {
  sendOrderConfirmedWhatsApp,
  sendOrderShippedWhatsApp,
} from "../services/aisensy.service.js";
import { markCustomerCartsRecovered } from "./whatsapp.controller.js";
import {
  DEFAULT_SHIPPING_BOX,
  DEFAULT_WEIGHT_BY_TYPE,
  computeOrderPackaging,
  normalizeBoxDimensions,
} from "../utils/shippingBox.js";

const escapeRegex = (str = "") => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const SHIPPING_CHARGE_INR = 0;

function mergeTrackingHistory(current = [], incoming = []) {
  const history = [...current];
  const known = new Set(history.map((event) =>
    `${event.status}|${event.location}|${new Date(event.timestamp).getTime()}`
  ));
  for (const event of incoming) {
    const timestamp = new Date(event.timestamp);
    const key = `${event.status}|${event.location}|${timestamp.getTime()}`;
    if (!known.has(key)) {
      history.push(event);
      known.add(key);
    }
  }
  return history.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
}

function applyTrackingToOrder(order, tracking) {
  order.delhivery.status = tracking.status;
  order.delhivery.location = tracking.location;
  order.delhivery.trackingHistory = mergeTrackingHistory(
    order.delhivery.trackingHistory,
    tracking.trackingHistory
  );
  order.delhivery.lastTrackedAt = tracking.lastTrackedAt;
  if (tracking.orderStatus && order.orderStatus !== "Cancelled") {
    order.orderStatus = tracking.orderStatus;
  }
  if (order.orderStatus === "Delivered" && !order.deliveredAt) {
    const deliveredEvent = [...order.delhivery.trackingHistory]
      .reverse()
      .find((event) => /delivered/i.test(event.status));
    order.deliveredAt = deliveredEvent?.timestamp || new Date();
  }
}

function applyShipmentToOrder(order, shipment) {
  order.delhivery = {
    isShipped: true,
    awb: shipment.awb,
    courierName: shipment.courierName,
    status: shipment.status,
    location: shipment.location,
    pickupLocation: shipment.pickupLocation,
    weightGrams: shipment.weightGrams || order.totalWeightGrams || 100,
    dimensions: shipment.dimensions || order.shippingDimensions || { ...DEFAULT_SHIPPING_BOX },
    expectedDelivery: shipment.expectedDelivery,
    shippedAt: shipment.shippedAt,
    lastTrackedAt: new Date(),
    isDummyMode: shipment.isDummyMode,
    trackingHistory: [
      ...(order.delhivery?.trackingHistory || []),
      ...shipment.trackingHistory,
    ],
    rawResponse: shipment.rawResponse,
  };
  order.orderStatus = "Shipped";
}

async function createShipmentAfterPayment(order) {
  if (order.orderStatus === "Cancelled") return true;
  if (order.delhivery?.isShipped && order.delhivery?.awb) return true;

  let shipment;
  try {
    shipment = await createDelhiveryShipment({ order });
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    console.error(
      "Automatic Delhivery shipment creation failed for order %s: %s",
      order.orderNumber,
      reason
    );

    if (!order.delhivery) {
      order.delhivery = { trackingHistory: [] };
    }
    order.delhivery.status = "Shipment Creation Failed";
    order.delhivery.trackingHistory = [
      ...(order.delhivery.trackingHistory || []),
      {
        status: "Shipment Creation Failed",
        location: order.shippingAddress?.city || "",
        remarks: "Automatic shipment creation failed. Admin can retry shipment creation.",
        timestamp: new Date(),
      },
    ];

    try {
      await order.save();
    } catch (saveError) {
      console.error(
        "Could not save automatic shipment failure status for order %s: %s",
        order.orderNumber,
        saveError instanceof Error ? saveError.message : String(saveError)
      );
    }

    return false;
  }

  applyShipmentToOrder(order, shipment);
  await order.save();
  return true;
}

const groupSelectedProducts = (orderedProducts = []) => {
  const grouped = new Map();
  for (const prod of orderedProducts) {
    if (!prod?._id) continue;
    const key = String(prod._id);
    if (grouped.has(key)) {
      grouped.get(key).qty += 1;
    } else {
      grouped.set(key, {
        productId: key,
        name: prod.name || "BLCK Socks",
        skuCode: prod.skuCode || "",
        categoryName: prod.category?.name || "",
        image: prod.image?.url || "",
        qty: 1,
      });
    }
  }
  return Array.from(grouped.values());
};

const resolveComboPairSelectedItems = async (itemDoc, rawSelectedIds) => {
  const comboCatId = String(
    itemDoc?.category?._id ||
      itemDoc?.category ||
      itemDoc?.products?.[0]?.category?._id ||
      itemDoc?.products?.[0]?.category ||
      ""
  );

  if (Array.isArray(rawSelectedIds) && rawSelectedIds.length > 0) {
    if (itemDoc?.allowCustomSelection === false) {
      throw new Error(`"${itemDoc.name}" does not allow custom selection`);
    }
    if (rawSelectedIds.length !== 3) {
      throw new Error(`Please select exactly 3 pairs for "${itemDoc.name}"`);
    }

    const cleanIds = rawSelectedIds.map((id) => String(id || "").trim());
    const invalidId = cleanIds.find((id) => !mongoose.Types.ObjectId.isValid(id));
    if (invalidId) {
      throw new Error(`Invalid sock selection in "${itemDoc.name}"`);
    }

    const uniqueIds = [...new Set(cleanIds)];
    const foundProducts = await Product.find({
      _id: { $in: uniqueIds },
      isDeleted: false,
      isActive: true,
    })
      .populate("category", "name _id")
      .lean();

    const byId = new Map(foundProducts.map((p) => [String(p._id), p]));
    const orderedProducts = [];

    for (const pid of cleanIds) {
      const prod = byId.get(pid);
      if (!prod) {
        throw new Error(`One or more selected socks in "${itemDoc.name}" are unavailable`);
      }
      const prodCatId = String(prod.category?._id || prod.category || "");
      if (comboCatId && prodCatId !== comboCatId) {
        throw new Error(
          `All 3 socks in "${itemDoc.name}" must belong to the same collection`
        );
      }
      orderedProducts.push(prod);
    }

    return groupSelectedProducts(orderedProducts);
  }

  return groupSelectedProducts(itemDoc?.products || []);
};

export async function resolveAuthoritativeItems(rawItems) {
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    throw new Error("Your cart is empty");
  }

  const resolvedItems = [];
  let subtotal = 0;

  for (const row of rawItems) {
    const rawId = String(row?.id || row?.itemId || "").trim();
    const qty = Math.max(1, parseInt(row?.qty, 10) || 1);
    const size = String(row?.size || "Free Size").trim() || "Free Size";

    if (!rawId) continue;

    let itemDoc = null;
    let itemType = "product";
    let name = row?.name || "BLCK Item";
    let image = row?.image || "";
    let unitPrice = 0;

    if (mongoose.Types.ObjectId.isValid(rawId)) {
      itemDoc = await Product.findOne({ _id: rawId, isDeleted: false, isActive: true }).lean();
      if (itemDoc) {
        itemType = "product";
        name = itemDoc.name;
        image = itemDoc.image?.url || image;
        unitPrice = Number(itemDoc.price);
      } else {
        itemDoc = await ComboPair.findOne({ _id: rawId, isDeleted: false, isActive: true })
          .populate("category", "name _id")
          .populate({
            path: "products",
            select: "image name skuCode category isActive",
            populate: { path: "category", select: "name _id" },
          })
          .lean();
        if (itemDoc) {
          itemType = "comboPair";
          name = itemDoc.name;
          image = itemDoc.products?.[0]?.image?.url || image;
          unitPrice = Number(itemDoc.salePrice);
        } else {
          itemDoc = await BundleCombo.findOne({ _id: rawId, isDeleted: false, isActive: true })
            .populate("products", "image name")
            .lean();
          if (itemDoc) {
            itemType = "bundleCombo";
            name = itemDoc.name;
            image = itemDoc.products?.[0]?.image?.url || image;
            unitPrice = Number(itemDoc.salePrice);
          }
        }
      }
    }

    if (!itemDoc) {
      // Static fallback only if client provided valid snapshot item
      const catHint = String(row?.category || "").toUpperCase();
      itemType = catHint.includes("BUNDLE")
        ? "bundleCombo"
        : catHint.includes("3-PAIR") || catHint.includes("COMBO")
          ? "comboPair"
          : "product";
      unitPrice = Math.max(1, Number(row?.unitPrice) || 0);
      if (!unitPrice) {
        throw new Error(`Product "${name}" is no longer available`);
      }
    }

    const weightPerUnit =
      Number(itemDoc?.weightGrams) > 0
        ? Number(itemDoc.weightGrams)
        : DEFAULT_WEIGHT_BY_TYPE[itemType] || 100;
    const itemBox = normalizeBoxDimensions(
      itemDoc?.shippingDimensions,
      DEFAULT_SHIPPING_BOX
    );
    const itemWeightGrams = weightPerUnit * qty;
    const lineTotal = unitPrice * qty;

    let selectedItems = [];
    if (itemType === "comboPair" && itemDoc) {
      selectedItems = await resolveComboPairSelectedItems(
        itemDoc,
        row?.selectedProductIds
      );
      if (selectedItems[0]?.image) {
        image = selectedItems[0].image;
      }
    }

    subtotal += lineTotal;

    resolvedItems.push({
      itemId: rawId,
      itemType,
      name,
      image,
      size,
      qty,
      unitPrice,
      lineTotal,
      weightGrams: itemWeightGrams,
      shippingDimensions: itemBox,
      selectedItems,
    });
  }

  if (!resolvedItems.length) {
    throw new Error("No valid items in order");
  }

  const { totalWeightGrams, shippingDimensions } = computeOrderPackaging(resolvedItems);

  return {
    items: resolvedItems,
    subtotal,
    totalWeightGrams,
    shippingDimensions,
  };
}

// POST /api/orders/checkout/razorpay-order (Customer Protected)
// Creates ONLY a Razorpay order session — does NOT create an Order in DB until payment succeeds
export const createCheckoutSession = async (req, res) => {
  try {
    const customer = req.customer;
    const { items: rawItems, addressId, couponCode } = req.body;

    const chosenAddress = customer.shippingAddresses.id(addressId);
    if (!chosenAddress) {
      return res.status(400).json({
        success: false,
        message: "Please select or save a valid shipping address",
      });
    }

    const { items, subtotal, totalWeightGrams, shippingDimensions } =
      await resolveAuthoritativeItems(rawItems);

    let discountAmount = 0;
    let appliedCode = null;
    if (couponCode?.trim()) {
      const discountResult = await evaluateDiscountForSubtotal(couponCode, subtotal);
      discountAmount = discountResult.discountAmount;
      appliedCode = discountResult.code;
    }

    const shippingFee = SHIPPING_CHARGE_INR;
    const total = Math.max(1, subtotal - discountAmount) + shippingFee;
    const amountPaise = Math.round(total * 100);

    const receipt = `rcpt_${customer.customerId || customer._id}_${Date.now().toString().slice(-6)}`;
    const rzpResult = await createRazorpayOrder({
      amountPaise,
      receipt,
      notes: {
        customerId: String(customer._id),
        customerEmail: customer.email,
        couponCode: appliedCode || "",
      },
    });

    return res.status(200).json({
      success: true,
      data: {
        keyId: rzpResult.keyId,
        isDummyMode: rzpResult.isDummyMode,
        razorpayOrderId: rzpResult.order.id,
        amount: amountPaise,
        currency: "INR",
        dummySignaturePreview: rzpResult.isDummyMode
          ? computeRazorpaySignature(rzpResult.order.id, `pay_dummy_${Date.now()}`)
          : undefined,
        pricing: {
          subtotal,
          discountCode: appliedCode,
          discountAmount,
          shippingFee,
          total,
        },
        totalWeightGrams,
        itemsCount: items.reduce((s, i) => s + i.qty, 0),
      },
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message || "Could not initiate payment",
    });
  }
};

// POST /api/orders/checkout/verify-payment (Customer Protected)
// Verifies payment signature first; ONLY creates & saves Order when Razorpay payment succeeds
export const verifyPaymentAndCreateOrder = async (req, res) => {
  try {
    const customer = req.customer;
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      paymentMethodLabel,
      items: rawItems,
      addressId,
      couponCode,
      isDummySimulation,
    } = req.body;

    if (!razorpay_order_id || !razorpay_payment_id) {
      return res.status(400).json({
        success: false,
        message: "Payment verification details missing. Order not created.",
      });
    }

    // Verify signature (compute server-side signature only if dummy simulation passes valid test flag)
    let signatureToVerify = razorpay_signature;
    let dummyUsed = false;
    if (isDummySimulation && String(razorpay_order_id).startsWith("order_dummy_")) {
      signatureToVerify = computeRazorpaySignature(razorpay_order_id, razorpay_payment_id);
      dummyUsed = true;
    }

    const isValidSignature = verifyRazorpaySignature({
      razorpayOrderId: razorpay_order_id,
      razorpayPaymentId: razorpay_payment_id,
      razorpaySignature: signatureToVerify,
    });

    if (!isValidSignature) {
      return res.status(400).json({
        success: false,
        message: "Payment verification failed. No order was placed.",
      });
    }

    // Prevent duplicate order creation on double-submit after verifying this customer's payment.
    const existingPaidOrder = await Order.findOne({
      "payment.razorpayPaymentId": razorpay_payment_id,
    });
    if (existingPaidOrder) {
      if (String(existingPaidOrder.customer) !== String(customer._id)) {
        return res.status(400).json({
          success: false,
          message: "Payment verification failed. No order was placed.",
        });
      }

      await ensurePaymentRecord(existingPaidOrder);
      const shipmentCreated = await createShipmentAfterPayment(existingPaidOrder);
      return res.status(200).json({
        success: true,
        message: shipmentCreated
          ? "Order already confirmed"
          : "Order already confirmed. Shipment creation failed and can be retried from admin.",
        data: existingPaidOrder,
      });
    }

    const chosenAddress = customer.shippingAddresses.id(addressId);
    if (!chosenAddress) {
      return res.status(400).json({
        success: false,
        message: "Shipping address not found",
      });
    }

    const { items, subtotal, totalWeightGrams, shippingDimensions } =
      await resolveAuthoritativeItems(rawItems);

    let discountAmount = 0;
    let appliedCode = null;
    let discountDoc = null;
    if (couponCode?.trim()) {
      const discountResult = await evaluateDiscountForSubtotal(couponCode, subtotal);
      discountAmount = discountResult.discountAmount;
      appliedCode = discountResult.code;
      discountDoc = discountResult.discount;
    }

    const shippingFee = SHIPPING_CHARGE_INR;
    const total = Math.max(1, subtotal - discountAmount) + shippingFee;

    // Persist the paid order before attempting Delhivery shipment creation.
    const order = await Order.create({
      customer: customer._id,
      customerSnapshot: {
        firstName: customer.firstName,
        lastName: customer.lastName,
        name: customer.name || `${customer.firstName} ${customer.lastName}`.trim(),
        email: customer.email,
        phone: customer.phone,
      },
      shippingAddress: {
        label: chosenAddress.label || "Home",
        pincode: chosenAddress.pincode,
        city: chosenAddress.city,
        state: chosenAddress.state,
        address: chosenAddress.address,
        apartment: chosenAddress.apartment || "",
        country: chosenAddress.country || "India",
      },
      items,
      totalWeightGrams,
      shippingDimensions,
      pricing: {
        subtotal,
        discountCode: appliedCode,
        discountAmount,
        shippingFee,
        total,
      },
      payment: {
        gateway: "Razorpay",
        status: "Paid",
        razorpayOrderId: razorpay_order_id,
        razorpayPaymentId: razorpay_payment_id,
        razorpaySignature: signatureToVerify,
        method: paymentMethodLabel || "Razorpay Prepaid",
        paidAt: new Date(),
        isDummyMode: dummyUsed,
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
            remarks: "Prepaid payment verified via Razorpay. Preparing for dispatch.",
            timestamp: new Date(),
          },
        ],
      },
    });
    await ensurePaymentRecord(order);
    const shipmentCreated = await createShipmentAfterPayment(order);

    // Update customer metrics & coupon usage asynchronously cleanly
    const updates = [
      Customer.findByIdAndUpdate(customer._id, {
        $inc: { totalOrders: 1, totalSpent: total },
        $set: { lastOrderAt: new Date(), activeBuyer: true },
      }),
    ];

    if (discountDoc) {
      updates.push(
        Discount.findByIdAndUpdate(discountDoc._id, { $inc: { usedCount: 1 } })
      );
    }

    // Best-effort product stock decrement for individual products & combo picks
    for (const line of items) {
      if (line.itemType === "product" && mongoose.Types.ObjectId.isValid(line.itemId)) {
        updates.push(
          Product.findOneAndUpdate(
            { _id: line.itemId, stock: { $gte: line.qty } },
            { $inc: { stock: -line.qty } }
          )
        );
      } else if (Array.isArray(line.selectedItems) && line.selectedItems.length > 0) {
        for (const sub of line.selectedItems) {
          const decQty = (Number(sub.qty) || 1) * line.qty;
          if (mongoose.Types.ObjectId.isValid(sub.productId) && decQty > 0) {
            updates.push(
              Product.findOneAndUpdate(
                { _id: sub.productId, stock: { $gte: decQty } },
                { $inc: { stock: -decQty } }
              )
            );
          }
        }
      }
    }

    await Promise.all(updates);

    sendOrderConfirmationEmail(order).catch((mailErr) => {
      console.warn("[Mail] Order confirmation email failed:", mailErr.message);
    });
    sendAdminNewOrderAlert(order).catch((mailErr) => {
      console.warn("[Mail] Admin order alert failed:", mailErr.message);
    });
    markCustomerCartsRecovered({
      customerId: customer._id,
      phone: customer.phone,
      orderNumber: order.orderNumber,
    }).catch((recErr) => {
      console.warn("[AiSensy] Mark cart recovered failed:", recErr.message);
    });
    sendOrderConfirmedWhatsApp(order).catch((waErr) => {
      console.warn("[AiSensy] Order confirmed WhatsApp failed:", waErr.message);
    });

    return res.status(201).json({
      success: true,
      message: shipmentCreated
        ? "Payment verified, order confirmed, and shipment created!"
        : "Payment verified and order confirmed. Shipment creation failed and can be retried from admin.",
      data: order,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to verify payment",
    });
  }
};

// GET /api/orders/my-orders (Customer Protected)
export const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({
      customer: req.customer._id,
      "payment.status": { $in: ["Paid", "COD"] },
    })
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      count: orders.length,
      data: orders,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET /api/orders/my-orders/:id/track (Customer Protected)
export const trackMyOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const order = await Order.findOne({
      _id: id,
      customer: req.customer._id,
      "payment.status": { $in: ["Paid", "COD"] },
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    if (!order.delhivery?.isShipped || !order.delhivery?.awb) {
      return res.status(200).json({
        success: true,
        message: "Order confirmed and waiting for studio dispatch",
        data: order,
      });
    }

    const tracking = await trackDelhiveryShipment({
      awb: order.delhivery.awb,
      order,
    });

    applyTrackingToOrder(order, tracking);

    await order.save();

    return res.status(200).json({
      success: true,
      message: "Live tracking synced",
      data: order,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Unable to fetch live tracking",
    });
  }
};

// GET /api/orders (Admin Protected) — Confirmed Paid & COD orders
export const getAdminOrders = async (req, res) => {
  try {
    const filter = { "payment.status": { $in: ["Paid", "COD"] } };
    const { status, search, tab } = req.query;

    if (tab === "ready_to_ship") {
      filter["delhivery.isShipped"] = false;
      filter.orderStatus = { $in: ["Confirmed", "Processing"] };
    } else if (tab === "shipped") {
      filter["delhivery.isShipped"] = true;
      filter.orderStatus = { $in: ["Shipped", "In Transit", "Out for Delivery"] };
    } else if (tab === "delivered") {
      filter.orderStatus = "Delivered";
    } else if (tab === "cancelled") {
      filter.orderStatus = "Cancelled";
    }

    if (status && status !== "All") {
      filter.orderStatus = status;
    }

    if (search?.trim()) {
      const regex = new RegExp(escapeRegex(search.trim()), "i");
      filter.$or = [
        { orderNumber: regex },
        { "delhivery.awb": regex },
        { "customerSnapshot.name": regex },
        { "customerSnapshot.email": regex },
        { "customerSnapshot.phone": regex },
        { "shippingAddress.city": regex },
        { "shippingAddress.pincode": regex },
      ];
    }

    const [orders, totalPaid, readyToShip, inTransit, delivered] = await Promise.all([
      Order.find(filter).sort({ createdAt: -1 }).lean(),
      Order.countDocuments({ "payment.status": { $in: ["Paid", "COD"] } }),
      Order.countDocuments({
        "payment.status": { $in: ["Paid", "COD"] },
        "delhivery.isShipped": false,
        orderStatus: { $in: ["Confirmed", "Processing"] },
      }),
      Order.countDocuments({
        "payment.status": { $in: ["Paid", "COD"] },
        "delhivery.isShipped": true,
        orderStatus: { $in: ["Shipped", "In Transit", "Out for Delivery"] },
      }),
      Order.countDocuments({
        "payment.status": { $in: ["Paid", "COD"] },
        orderStatus: "Delivered",
      }),
    ]);

    const delhiveryCfg = getDelhiveryConfig();

    return res.status(200).json({
      success: true,
      count: orders.length,
      stats: {
        totalPaid,
        readyToShip,
        inTransit,
        delivered,
      },
      delhiveryConfig: {
        defaultPickupLocation: delhiveryCfg.pickupLocation,
        baseUrl: delhiveryCfg.baseUrl,
        isDummyMode: delhiveryCfg.isDummyMode,
      },
      data: orders,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET /api/orders/:id (Admin Protected)
export const getAdminOrderById = async (req, res) => {
  try {
    const order = await Order.findOne({
      _id: req.params.id,
      "payment.status": { $in: ["Paid", "COD"] },
    });

    if (!order) {
      return res.status(404).json({ success: false, message: "Order not found" });
    }

    return res.status(200).json({ success: true, data: order });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// POST /api/orders/:id/ship (Admin Protected) — Manually ship confirmed order via Delhivery
export const shipOrderToDelhivery = async (req, res) => {
  try {
    const order = await Order.findOne({
      _id: req.params.id,
      "payment.status": { $in: ["Paid", "COD"] },
    });

    if (!order) {
      return res.status(404).json({ success: false, message: "Paid order not found" });
    }

    if (order.orderStatus === "Cancelled") {
      return res.status(400).json({
        success: false,
        message: "Cancelled orders cannot be shipped",
      });
    }

    if (order.delhivery?.isShipped && order.delhivery?.awb) {
      return res.status(400).json({
        success: false,
        message: `Order already shipped with AWB ${order.delhivery.awb}`,
      });
    }

    const {
      pickupLocation,
      weightGrams,
      lengthCm,
      widthCm,
      heightCm,
      shippingDimensions,
    } = req.body || {};

    const hasCustomDims =
      lengthCm !== undefined ||
      widthCm !== undefined ||
      heightCm !== undefined ||
      shippingDimensions !== undefined;

    const dimensionsOverride = hasCustomDims
      ? normalizeBoxDimensions(
          {
            ...(shippingDimensions && typeof shippingDimensions === "object"
              ? shippingDimensions
              : {}),
            ...(lengthCm !== undefined ? { lengthCm } : {}),
            ...(widthCm !== undefined ? { widthCm } : {}),
            ...(heightCm !== undefined ? { heightCm } : {}),
          },
          order.shippingDimensions || DEFAULT_SHIPPING_BOX
        )
      : undefined;

    const shipment = await createDelhiveryShipment({
      order,
      pickupLocationOverride: pickupLocation,
      weightGramsOverride: weightGrams,
      dimensionsOverride,
    });

    if (weightGrams && Number(weightGrams) >= 100) {
      order.totalWeightGrams = Number(weightGrams);
    }
    if (shipment.dimensions) {
      order.shippingDimensions = shipment.dimensions;
    }

    applyShipmentToOrder(order, shipment);

    await order.save();

    sendOrderShippedEmail(order).catch((mailErr) => {
      console.warn("[Mail] Order shipped email failed:", mailErr.message);
    });
    sendOrderShippedWhatsApp(order).catch((waErr) => {
      console.warn("[AiSensy] Order shipped WhatsApp failed:", waErr.message);
    });

    return res.status(200).json({
      success: true,
      message: `Shipped via Delhivery! AWB: ${shipment.awb}`,
      data: order,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to ship order with Delhivery",
    });
  }
};

// GET /api/orders/:id/track (Admin Protected)
export const trackAdminOrder = async (req, res) => {
  try {
    const order = await Order.findOne({
      _id: req.params.id,
      "payment.status": { $in: ["Paid", "COD"] },
    });

    if (!order) {
      return res.status(404).json({ success: false, message: "Order not found" });
    }

    if (!order.delhivery?.isShipped || !order.delhivery?.awb) {
      return res.status(400).json({
        success: false,
        message: "Order has not been shipped with Delhivery yet",
      });
    }

    const tracking = await trackDelhiveryShipment({
      awb: order.delhivery.awb,
      order,
    });

    applyTrackingToOrder(order, tracking);

    await order.save();

    return res.status(200).json({
      success: true,
      message: `AWB ${order.delhivery.awb} synced: ${order.delhivery.status}`,
      data: order,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to track AWB",
    });
  }
};

// PATCH /api/orders/:id/status (Admin Protected)
export const updateAdminOrderStatus = async (req, res) => {
  try {
    const { orderStatus } = req.body;
    const validStatuses = [
      "Confirmed",
      "Processing",
      "Shipped",
      "In Transit",
      "Out for Delivery",
      "Delivered",
      "Cancelled",
    ];

    if (!validStatuses.includes(orderStatus)) {
      return res.status(400).json({ success: false, message: "Invalid order status" });
    }

    const order = await Order.findOne({
      _id: req.params.id,
      "payment.status": { $in: ["Paid", "COD"] },
    });

    if (!order) {
      return res.status(404).json({ success: false, message: "Order not found" });
    }

    order.orderStatus = orderStatus;
    if (orderStatus === "Delivered") {
      order.delhivery.status = "Delivered";
      order.delhivery.lastTrackedAt = new Date();
      order.deliveredAt = order.deliveredAt || new Date();
    }
    await order.save();

    return res.status(200).json({
      success: true,
      message: `Order status updated to ${orderStatus}`,
      data: order,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
