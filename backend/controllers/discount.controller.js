import mongoose from "mongoose";
import Discount from "../models/discount.model.js";

const escapeRegex = (str = "") => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const parseBool = (val, fallback = true) => {
  if (val === undefined || val === null || val === "") return fallback;
  if (typeof val === "boolean") return val;
  return String(val).toLowerCase() === "true";
};

// POST /api/discounts
export const createDiscount = async (req, res) => {
  try {
    const {
      code,
      type,
      value,
      minOrderValue,
      usageLimit,
      expiresAt,
      description,
      isActive,
    } = req.body;

    if (!code?.trim()) {
      return res.status(400).json({ success: false, message: "Coupon code is required" });
    }

    const cleanCode = code.trim().toUpperCase();
    const existing = await Discount.findOne({ code: cleanCode, isDeleted: false });
    if (existing) {
      return res.status(409).json({ success: false, message: `Code "${cleanCode}" already exists` });
    }

    if (!value || isNaN(value) || Number(value) < 1) {
      return res.status(400).json({ success: false, message: "Valid discount value is required" });
    }

    if (type === "percentage" && Number(value) > 100) {
      return res.status(400).json({ success: false, message: "Percentage discount cannot exceed 100%" });
    }

    if (!expiresAt) {
      return res.status(400).json({ success: false, message: "Expiry date is required" });
    }

    const discount = await Discount.create({
      code: cleanCode,
      type: type === "flat" ? "flat" : "percentage",
      value: Number(value),
      minOrderValue: Number(minOrderValue) || 0,
      usageLimit: Math.max(1, Number(usageLimit) || 100),
      expiresAt: new Date(expiresAt),
      description: description?.trim() || "",
      isActive: parseBool(isActive, true),
      isDeleted: false,
    });

    return res.status(201).json({
      success: true,
      message: `Promo code ${discount.code} created`,
      data: discount,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ success: false, message: "Coupon code already exists" });
    }
    return res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/discounts (Backend pagination, search, and filter)
export const getAllDiscounts = async (req, res) => {
  try {
    const filter = { isDeleted: false };

    if (req.query.isActive === "true" || req.query.isActive === "false") {
      filter.isActive = req.query.isActive === "true";
    }

    if (req.query.type === "percentage" || req.query.type === "flat") {
      filter.type = req.query.type;
    }

    if (req.query.expiry === "expired") {
      filter.expiresAt = { $lt: new Date() };
    } else if (req.query.expiry === "non-expired") {
      filter.expiresAt = { $gte: new Date() };
    }

    if (req.query.search?.trim()) {
      const regex = new RegExp(escapeRegex(req.query.search.trim()), "i");
      filter.$or = [{ code: regex }, { description: regex }];
    }

    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 10));
    const skip = (page - 1) * limit;

    const [discounts, total, totalAll, activeCount] = await Promise.all([
      Discount.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
      Discount.countDocuments(filter),
      Discount.countDocuments({ isDeleted: false }),
      Discount.countDocuments({ isDeleted: false, isActive: true }),
    ]);

    return res.status(200).json({
      success: true,
      count: discounts.length,
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
      stats: {
        total: totalAll,
        activeCount,
        inactiveCount: Math.max(0, totalAll - activeCount),
      },
      data: discounts,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// PUT /api/discounts/:id
export const updateDiscount = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "Invalid discount ID" });
    }

    const discount = await Discount.findOne({ _id: id, isDeleted: false });
    if (!discount) {
      return res.status(404).json({ success: false, message: "Discount code not found" });
    }

    const {
      code,
      type,
      value,
      minOrderValue,
      usageLimit,
      expiresAt,
      description,
      isActive,
    } = req.body;

    if (code?.trim()) {
      const cleanCode = code.trim().toUpperCase();
      const duplicate = await Discount.findOne({
        code: cleanCode,
        isDeleted: false,
        _id: { $ne: id },
      });
      if (duplicate) {
        return res.status(409).json({ success: false, message: `Code "${cleanCode}" already exists` });
      }
      discount.code = cleanCode;
    }

    if (type === "percentage" || type === "flat") {
      discount.type = type;
    }

    if (value !== undefined) {
      const numVal = Number(value);
      if (isNaN(numVal) || numVal < 1) {
        return res.status(400).json({ success: false, message: "Valid discount value is required" });
      }
      if (discount.type === "percentage" && numVal > 100) {
        return res.status(400).json({ success: false, message: "Percentage discount cannot exceed 100%" });
      }
      discount.value = numVal;
    }

    if (minOrderValue !== undefined) {
      discount.minOrderValue = Math.max(0, Number(minOrderValue) || 0);
    }

    if (usageLimit !== undefined) {
      discount.usageLimit = Math.max(1, Number(usageLimit) || 1);
    }

    if (expiresAt) {
      discount.expiresAt = new Date(expiresAt);
    }

    if (description !== undefined) {
      discount.description = String(description).trim();
    }

    if (isActive !== undefined) {
      discount.isActive = parseBool(isActive, discount.isActive);
    }

    await discount.save();

    return res.status(200).json({
      success: true,
      message: `Promo code ${discount.code} updated`,
      data: discount,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// PATCH /api/discounts/:id/toggle-status
export const toggleDiscountStatus = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "Invalid discount ID" });
    }

    const discount = await Discount.findOne({ _id: id, isDeleted: false });
    if (!discount) {
      return res.status(404).json({ success: false, message: "Discount code not found" });
    }

    discount.isActive = !discount.isActive;
    await discount.save();

    return res.status(200).json({
      success: true,
      message: `Promo code ${discount.code} ${discount.isActive ? "activated" : "deactivated"}`,
      data: discount,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export async function evaluateDiscountForSubtotal(rawCode, subtotal) {
  const cleanCode = String(rawCode || "").trim().toUpperCase();
  if (!cleanCode) {
    throw new Error("Please enter a coupon code");
  }

  const discount = await Discount.findOne({ code: cleanCode, isDeleted: false });
  if (!discount || !discount.isActive) {
    throw new Error("Invalid or inactive promo code");
  }

  if (discount.expiresAt) {
    const expiryEnd = new Date(discount.expiresAt);
    expiryEnd.setUTCHours(23, 59, 59, 999);
    if (expiryEnd < new Date()) {
      throw new Error("This promo code has expired");
    }
  }

  if (discount.usedCount >= discount.usageLimit) {
    throw new Error("This promo code has reached its usage limit");
  }

  if (Number(subtotal) < Number(discount.minOrderValue || 0)) {
    throw new Error(
      `Minimum order of ₹${discount.minOrderValue} required for ${discount.code}`
    );
  }

  const discountAmount =
    discount.type === "flat"
      ? Math.min(Number(subtotal), Number(discount.value))
      : Math.min(
          Number(subtotal),
          Math.round((Number(subtotal) * Number(discount.value)) / 100)
        );

  return {
    discount,
    code: discount.code,
    type: discount.type,
    value: discount.value,
    minOrderValue: Number(discount.minOrderValue || 0),
    discountAmount,
  };
}

// POST /api/discounts/validate (Public Checkout validation)
export const validateDiscount = async (req, res) => {
  try {
    const { code, subtotal } = req.body;
    const result = await evaluateDiscountForSubtotal(code, Number(subtotal) || 0);

    return res.status(200).json({
      success: true,
      message: `${result.code} applied! You save ₹${result.discountAmount}`,
      data: {
        code: result.code,
        type: result.type,
        value: result.value,
        minOrderValue: result.minOrderValue,
        discountAmount: result.discountAmount,
      },
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// DELETE /api/discounts/:id (Soft delete)
export const deleteDiscount = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "Invalid discount ID" });
    }

    const discount = await Discount.findOne({ _id: id, isDeleted: false });
    if (!discount) {
      return res.status(404).json({ success: false, message: "Discount code not found" });
    }

    discount.isDeleted = true;
    discount.isActive = false;
    await discount.save();

    return res.status(200).json({
      success: true,
      message: `Promo code ${discount.code} deleted`,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
