import mongoose from "mongoose";
import Product from "../models/product.model.js";
import { parseShippingSpecs } from "../utils/shippingBox.js";

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const parseBool = (val, fallback = true) => {
  if (val === undefined || val === null || val === "") return fallback;
  if (typeof val === "boolean") return val;
  return String(val).toLowerCase() === "true";
};

const validateProductsList = async (products, { exactCount, minCount, label }) => {
  if (!Array.isArray(products)) {
    return `${label} products must be an array`;
  }

  if (exactCount && products.length !== exactCount) {
    return `${label} requires exactly ${exactCount} products`;
  }

  if (minCount && products.length < minCount) {
    return `${label} requires at least ${minCount} products`;
  }

  const invalidId = products.find((id) => !mongoose.Types.ObjectId.isValid(id));
  if (invalidId) {
    return "One or more product IDs are invalid";
  }

  const uniqueIds = [...new Set(products.map(String))];
  const existingCount = await Product.countDocuments({
    _id: { $in: uniqueIds },
    isDeleted: false,
  });

  if (existingCount !== uniqueIds.length) {
    return "One or more selected products were not found";
  }

  return null;
};

const POPULATE_PRODUCTS = {
  path: "products",
  select: "name subName skuCode price compareAt stock image category isActive",
  populate: { path: "category", select: "name _id" },
};

const POPULATE_CATEGORY = {
  path: "category",
  select: "name _id",
};

const resolveComboCategoryId = async (categoryInput, products = []) => {
  if (categoryInput && mongoose.Types.ObjectId.isValid(categoryInput)) {
    return categoryInput;
  }
  const firstId = Array.isArray(products) && products[0] ? products[0] : null;
  if (!firstId || !mongoose.Types.ObjectId.isValid(firstId)) return null;
  const firstProduct = await Product.findById(firstId).select("category").lean();
  return firstProduct?.category || null;
};

export const createComboController = (
  Model,
  { label = "Combo", exactCount = null, minCount = 2, enableCustomSelection = false }
) => {
  const defaultWeight = label.toLowerCase().includes("bundle") ? 500 : 200;
  const populateSpecs = enableCustomSelection
    ? [POPULATE_PRODUCTS, POPULATE_CATEGORY]
    : [POPULATE_PRODUCTS];

  const create = async (req, res) => {
    try {
      const {
        name,
        subtitle,
        description,
        products,
        salePrice,
        comparePrice,
        isActive,
      } = req.body;

      if (!name?.trim()) {
        return res.status(400).json({ success: false, message: `${label} name is required` });
      }

      const productError = await validateProductsList(products, { exactCount, minCount, label });
      if (productError) {
        return res.status(400).json({ success: false, message: productError });
      }

      if (salePrice === undefined || salePrice === "" || isNaN(salePrice) || Number(salePrice) < 0) {
        return res.status(400).json({ success: false, message: "Valid sale price is required" });
      }

      const { shippingDimensions, weightGrams } = parseShippingSpecs(
        req.body,
        defaultWeight
      );

      const createPayload = {
        name: name.trim(),
        subtitle: subtitle?.trim() || "",
        description: description?.trim() || "",
        products,
        salePrice: Number(salePrice),
        comparePrice: Number(comparePrice) || 0,
        weightGrams,
        shippingDimensions,
        isActive: parseBool(isActive, true),
      };

      if (enableCustomSelection) {
        createPayload.category = await resolveComboCategoryId(req.body.category, products);
        createPayload.allowCustomSelection = parseBool(req.body.allowCustomSelection, true);
      }

      const doc = await Model.create(createPayload);

      const populated = await doc.populate(populateSpecs);

      return res.status(201).json({
        success: true,
        message: `${label} created successfully`,
        data: populated,
      });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  };

  const getAll = async (req, res) => {
    try {
      const filter = { isDeleted: false };

      if (req.query.isActive === "true" || req.query.isActive === "false") {
        filter.isActive = req.query.isActive === "true";
      }

      if (req.query.search?.trim()) {
        const regex = new RegExp(escapeRegex(req.query.search.trim()), "i");
        filter.$or = [{ name: regex }, { subtitle: regex }, { description: regex }];
      }

      if (req.query.all === "true") {
        const items = await Model.find(filter)
          .populate(populateSpecs)
          .sort({ createdAt: -1 });

        return res.status(200).json({
          success: true,
          count: items.length,
          total: items.length,
          page: 1,
          limit: items.length,
          totalPages: 1,
          data: items,
        });
      }

      const page = Math.max(1, parseInt(req.query.page, 10) || 1);
      const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 10));
      const skip = (page - 1) * limit;

      const [items, total] = await Promise.all([
        Model.find(filter)
          .populate(populateSpecs)
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit),
        Model.countDocuments(filter),
      ]);

      return res.status(200).json({
        success: true,
        count: items.length,
        total,
        page,
        limit,
        totalPages: Math.max(1, Math.ceil(total / limit)),
        data: items,
      });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  };

  const getById = async (req, res) => {
    try {
      const { id } = req.params;
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ success: false, message: `Invalid ${label} ID` });
      }

      const doc = await Model.findOne({ _id: id, isDeleted: false }).populate(populateSpecs);
      if (!doc) {
        return res.status(404).json({ success: false, message: `${label} not found` });
      }

      return res.status(200).json({ success: true, data: doc });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  };

  const update = async (req, res) => {
    try {
      const { id } = req.params;
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ success: false, message: `Invalid ${label} ID` });
      }

      const doc = await Model.findOne({ _id: id, isDeleted: false });
      if (!doc) {
        return res.status(404).json({ success: false, message: `${label} not found` });
      }

      const {
        name,
        subtitle,
        description,
        products,
        salePrice,
        comparePrice,
        isActive,
      } = req.body;

      if (name !== undefined) {
        if (!name.trim()) {
          return res.status(400).json({ success: false, message: `${label} name cannot be empty` });
        }
        doc.name = name.trim();
      }

      if (subtitle !== undefined) doc.subtitle = subtitle.trim();
      if (description !== undefined) doc.description = description.trim();

      if (products !== undefined) {
        const productError = await validateProductsList(products, { exactCount, minCount, label });
        if (productError) {
          return res.status(400).json({ success: false, message: productError });
        }
        doc.products = products;
      }

      if (salePrice !== undefined) {
        if (salePrice === "" || isNaN(salePrice) || Number(salePrice) < 0) {
          return res.status(400).json({ success: false, message: "Valid sale price is required" });
        }
        doc.salePrice = Number(salePrice);
      }

      if (comparePrice !== undefined) {
        doc.comparePrice = Number(comparePrice) || 0;
      }

      if (isActive !== undefined) {
        doc.isActive = parseBool(isActive, doc.isActive);
      }

      if (enableCustomSelection) {
        if (req.body.category !== undefined) {
          doc.category = await resolveComboCategoryId(
            req.body.category,
            products !== undefined ? products : doc.products
          );
        } else if (!doc.category) {
          doc.category = await resolveComboCategoryId(null, doc.products);
        }

        if (req.body.allowCustomSelection !== undefined) {
          doc.allowCustomSelection = parseBool(
            req.body.allowCustomSelection,
            doc.allowCustomSelection
          );
        }
      }

      if (
        req.body.weightGrams !== undefined ||
        req.body.lengthCm !== undefined ||
        req.body.widthCm !== undefined ||
        req.body.heightCm !== undefined ||
        req.body.shippingDimensions !== undefined
      ) {
        const { shippingDimensions, weightGrams } = parseShippingSpecs(
          req.body,
          doc.weightGrams || defaultWeight,
          doc.shippingDimensions || undefined
        );
        doc.shippingDimensions = shippingDimensions;
        doc.weightGrams = weightGrams;
      }

      await doc.save();
      const updated = await doc.populate(populateSpecs);

      return res.status(200).json({
        success: true,
        message: `${label} updated successfully`,
        data: updated,
      });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  };

  const remove = async (req, res) => {
    try {
      const { id } = req.params;
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ success: false, message: `Invalid ${label} ID` });
      }

      const doc = await Model.findOneAndUpdate(
        { _id: id, isDeleted: false },
        { $set: { isDeleted: true } },
        { returnDocument: "after" }
      );

      if (!doc) {
        return res.status(404).json({ success: false, message: `${label} not found` });
      }

      return res.status(200).json({
        success: true,
        message: `${label} deleted successfully`,
      });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  };

  const toggleStatus = async (req, res) => {
    try {
      const { id } = req.params;
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ success: false, message: `Invalid ${label} ID` });
      }

      const doc = await Model.findOne({ _id: id, isDeleted: false });
      if (!doc) {
        return res.status(404).json({ success: false, message: `${label} not found` });
      }

      doc.isActive = !doc.isActive;
      await doc.save();

      return res.status(200).json({
        success: true,
        message: `${label} ${doc.isActive ? "activated" : "deactivated"} successfully`,
        data: doc,
      });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  };

  return { create, getAll, getById, update, remove, toggleStatus };
};
