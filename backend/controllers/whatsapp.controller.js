import crypto from "crypto";
import mongoose from "mongoose";
import AbandonedCart from "../models/abandonedCart.model.js";
import {
  getAiSensyConfig,
  sendAbandonedCartWhatsApp,
  sendAiSensyCampaign,
} from "../services/aisensy.service.js";
import { processDueAbandonedCarts } from "../services/abandonedCart.scheduler.js";

const cleanPhone10 = (phone = "") => String(phone || "").replace(/\D/g, "").slice(-10);

export async function markCustomerCartsRecovered({ customerId, phone, orderNumber }) {
  const cleanPhone = cleanPhone10(phone);
  const orConds = [];
  if (customerId && mongoose.Types.ObjectId.isValid(customerId)) {
    orConds.push({ customer: customerId });
  }
  if (cleanPhone.length === 10) {
    orConds.push({ phone: cleanPhone });
  }
  if (!orConds.length) return;

  await AbandonedCart.updateMany(
    {
      $or: orConds,
      status: { $in: ["pending", "reminded", "failed"] },
    },
    {
      $set: {
        status: "recovered",
        recoveredAt: new Date(),
        recoveredOrderNumber: orderNumber || "",
      },
    }
  );
}

// POST /api/whatsapp/abandoned-cart (Public/Storefront checkout capture)
export const upsertAbandonedCart = async (req, res) => {
  try {
    const {
      customerId,
      name,
      firstName,
      email,
      phone,
      items,
      subtotal,
      couponCode,
      source,
      razorpayOrderId,
    } = req.body || {};

    const phone10 = cleanPhone10(phone);
    if (phone10.length !== 10 || !Array.isArray(items) || items.length === 0) {
      return res.status(200).json({ success: true, skipped: true });
    }

    const sanitizedItems = items
      .filter((i) => i && (i.id || i.itemId))
      .map((i) => ({
        id: String(i.id || i.itemId),
        name: String(i.name || "BLCK Item").trim(),
        image: String(i.image || ""),
        size: String(i.size || "One Size"),
        qty: Math.max(1, Number(i.qty) || 1),
        unitPrice: Math.max(0, Number(i.unitPrice) || 0),
        category: String(i.category || ""),
        detailPath: String(i.detailPath || ""),
        selectedProductIds: Array.isArray(i.selectedProductIds)
          ? i.selectedProductIds.map(String)
          : [],
        selectedSocks: Array.isArray(i.selectedSocks)
          ? i.selectedSocks.map((s) => ({
              id: String(s?.id || ""),
              name: String(s?.name || ""),
              image: String(s?.image || ""),
            }))
          : [],
        customSelectionText: String(i.customSelectionText || ""),
      }));

    if (!sanitizedItems.length) {
      return res.status(200).json({ success: true, skipped: true });
    }

    const cfg = getAiSensyConfig();
    const delayMs = cfg.abandonedDelayMinutes * 60 * 1000;
    const now = new Date();
    const scheduledFor = new Date(now.getTime() + delayMs);

    const existing = await AbandonedCart.findOne({
      phone: phone10,
      status: { $in: ["pending", "failed"] },
    }).sort({ updatedAt: -1 });

    const itemCount = sanitizedItems.reduce((s, it) => s + it.qty, 0);
    const resolvedSubtotal =
      Number(subtotal) ||
      sanitizedItems.reduce((s, it) => s + it.qty * it.unitPrice, 0);

    if (existing) {
      existing.customer =
        customerId && mongoose.Types.ObjectId.isValid(customerId)
          ? customerId
          : existing.customer;
      existing.customerName = String(name || existing.customerName || "").trim();
      existing.firstName = String(firstName || existing.firstName || "").trim();
      existing.email = String(email || existing.email || "").trim().toLowerCase();
      existing.items = sanitizedItems;
      existing.itemCount = itemCount;
      existing.subtotal = resolvedSubtotal;
      existing.couponCode = String(couponCode || "").trim();
      existing.source = source || existing.source;
      if (razorpayOrderId) existing.razorpayOrderId = String(razorpayOrderId);
      existing.lastActivityAt = now;
      existing.reminderScheduledFor = scheduledFor;
      if (existing.status === "failed") {
        existing.status = "pending";
        existing.attempts = 0;
        existing.lastError = "";
      }
      await existing.save();

      return res.status(200).json({
        success: true,
        data: { recoveryToken: existing.recoveryToken },
      });
    }

    const recoveryToken = crypto.randomBytes(10).toString("hex");
    const created = await AbandonedCart.create({
      recoveryToken,
      customer:
        customerId && mongoose.Types.ObjectId.isValid(customerId) ? customerId : null,
      customerName: String(name || "").trim(),
      firstName: String(firstName || String(name || "").split(" ")[0] || "").trim(),
      email: String(email || "").trim().toLowerCase(),
      phone: phone10,
      items: sanitizedItems,
      itemCount,
      subtotal: resolvedSubtotal,
      couponCode: String(couponCode || "").trim(),
      source: source || "checkout_visit",
      razorpayOrderId: String(razorpayOrderId || ""),
      status: "pending",
      lastActivityAt: now,
      reminderScheduledFor: scheduledFor,
    });

    return res.status(201).json({
      success: true,
      data: { recoveryToken: created.recoveryToken },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to record checkout session",
    });
  }
};

// GET /api/whatsapp/recover/:token (Public - Restore abandoned cart on storefront)
export const getRecoveryCartByToken = async (req, res) => {
  try {
    const token = String(req.params.token || "").trim();
    if (!token) {
      return res.status(400).json({ success: false, message: "Invalid recovery link" });
    }

    const doc = await AbandonedCart.findOne({ recoveryToken: token }).lean();
    if (!doc) {
      return res.status(404).json({ success: false, message: "Recovery link expired" });
    }

    return res.status(200).json({
      success: true,
      data: {
        recoveryToken: doc.recoveryToken,
        status: doc.status,
        items: doc.items || [],
        couponCode: doc.couponCode || "",
        firstName: doc.firstName || "",
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to load recovery cart",
    });
  }
};

// GET /api/whatsapp/abandoned-carts (Admin Protected)
export const getAdminAbandonedCarts = async (req, res) => {
  try {
    const { status } = req.query;
    const filter = {};
    if (status && status !== "all") {
      filter.status = status;
    }

    const [carts, pendingCount, remindedCount, recoveredCount, failedCount] =
      await Promise.all([
        AbandonedCart.find(filter).sort({ lastActivityAt: -1 }).limit(100).lean(),
        AbandonedCart.countDocuments({ status: "pending" }),
        AbandonedCart.countDocuments({ status: "reminded" }),
        AbandonedCart.countDocuments({ status: "recovered" }),
        AbandonedCart.countDocuments({ status: "failed" }),
      ]);

    const cfg = getAiSensyConfig();

    return res.status(200).json({
      success: true,
      stats: {
        pending: pendingCount,
        reminded: remindedCount,
        recovered: recoveredCount,
        failed: failedCount,
      },
      config: {
        hasApiKey: cfg.hasApiKey,
        abandonedCampaign: cfg.abandonedCampaign,
        orderCampaign: cfg.orderCampaign,
        shippedCampaign: cfg.shippedCampaign,
        abandonedDelayMinutes: cfg.abandonedDelayMinutes,
        storefrontUrl: cfg.storefrontUrl,
      },
      data: carts,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch abandoned carts",
    });
  }
};

// POST /api/whatsapp/abandoned-carts/:id/remind (Admin Protected)
export const sendManualAbandonedReminder = async (req, res) => {
  try {
    const doc = await AbandonedCart.findById(req.params.id);
    if (!doc) {
      return res.status(404).json({ success: false, message: "Abandoned cart not found" });
    }

    const result = await sendAbandonedCartWhatsApp(doc);
    if (result?.skipped) {
      return res.status(400).json({
        success: false,
        message: result.reason || "AiSensy configuration incomplete",
      });
    }

    doc.status = "reminded";
    doc.remindedAt = new Date();
    doc.attempts = (doc.attempts || 0) + 1;
    doc.lastError = "";
    await doc.save();

    return res.status(200).json({
      success: true,
      message: `WhatsApp reminder sent to +91${doc.phone}`,
      data: doc,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to send WhatsApp reminder",
    });
  }
};

// POST /api/whatsapp/run-due (Admin Protected)
export const triggerDueAbandonedCartsNow = async (_req, res) => {
  await processDueAbandonedCarts();
  return res.status(200).json({
    success: true,
    message: "Processed due abandoned cart reminders",
  });
};

// POST /api/whatsapp/test (Admin Protected)
export const sendTestAiSensyMessage = async (req, res) => {
  try {
    const { phone, campaignType = "abandoned", name = "Shivam" } = req.body || {};
    const cfg = getAiSensyConfig();

    if (!cfg.hasApiKey) {
      return res.status(400).json({
        success: false,
        message: "AISENSY_API_KEY is not configured in backend/.env",
      });
    }

    let campaignName = cfg.abandonedCampaign;
    let templateParams = [
      name,
      "Bamboo Combo",
      "₹600",
      `${cfg.storefrontUrl}/checkout`,
    ];

    if (campaignType === "order") {
      campaignName = cfg.orderCampaign;
      templateParams = [name, "BLCK-TEST-001", "Bamboo Combo", "₹600"];
    } else if (campaignType === "shipped") {
      campaignName = cfg.shippedCampaign;
      templateParams = [name, "BLCK-TEST-001", "78325510000173", `${cfg.storefrontUrl}/profile`];
    }

    if (!campaignName) {
      return res.status(400).json({
        success: false,
        message: `Campaign name for "${campaignType}" is not configured in backend/.env`,
      });
    }

    const result = await sendAiSensyCampaign({
      campaignName,
      phone,
      userName: name,
      templateParams,
      source: "blck-admin-test",
    });

    return res.status(200).json({
      success: true,
      message: `Test WhatsApp sent to ${result.destination} (${campaignName})`,
      data: result,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to send test AiSensy message",
    });
  }
};
