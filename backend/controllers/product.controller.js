import mongoose from "mongoose";
import Product from "../models/product.model.js";
import Category from "../models/category.model.js";
import { uploadFile } from "../services/storage.service.js";
import { DEFAULT_WEIGHT_BY_TYPE, parseShippingSpecs } from "../utils/shippingBox.js";

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const parseBool = (val, fallback = true) => {
  if (val === undefined || val === null || val === "") return fallback;
  if (typeof val === "boolean") return val;
  return String(val).toLowerCase() === "true";
};

const parseStringArray = (val, fallback = []) => {
  if (val === undefined || val === null) return fallback;
  if (Array.isArray(val)) {
    return val.map((item) => String(item || "").trim()).filter(Boolean);
  }
  if (typeof val === "string") {
    const trimmed = val.trim();
    if (!trimmed) return [];
    try {
      const parsed = JSON.parse(trimmed);
      if (Array.isArray(parsed)) {
        return parsed.map((item) => String(item || "").trim()).filter(Boolean);
      }
    } catch {
      return trimmed
        .split(/\r?\n/)
        .map((item) => item.trim())
        .filter(Boolean);
    }
  }
  return fallback;
};

// CREATE PRODUCT
export const createProduct = async (req, res) => {
  try {
    const {
      name,
      subName,
      skuCode,
      category,
      price,
      compareAt,
      stock,
      sizes,
      fitFabricTitle,
      fabricDetails,
      isActive,
    } = req.body;

    if (!name?.trim()) {
      return res
        .status(400)
        .json({ success: false, message: "Product name is required" });
    }

    if (!category || !mongoose.Types.ObjectId.isValid(category)) {
      return res
        .status(400)
        .json({ success: false, message: "Valid category ID is required" });
    }

    const categoryExists = await Category.findOne({
      _id: category,
      isDeleted: false,
    });
    if (!categoryExists) {
      return res
        .status(404)
        .json({ success: false, message: "Category not found" });
    }

    if (!price || isNaN(price) || Number(price) < 0) {
      return res
        .status(400)
        .json({ success: false, message: "Valid price is required" });
    }

    // Handle main image upload
    let imageData = { url: "", publicId: "", storage: "" };
    if (req.files?.image?.[0]) {
      const uploaded = await uploadFile(req.files.image[0]);
      imageData = {
        url: uploaded.url,
        publicId: uploaded.publicId,
        storage: uploaded.storage,
      };
    } else if (req.body.imageUrl) {
      imageData = { url: req.body.imageUrl, publicId: "", storage: "external" };
    }

    // Handle gallery images upload
    let galleryImages = [];
    if (req.files?.images?.length) {
      const uploads = await Promise.all(
        req.files.images.map((f) => uploadFile(f))
      );
      galleryImages = uploads.map((u) => ({
        url: u.url,
        publicId: u.publicId,
        storage: u.storage,
      }));
    }
    if (req.body.galleryUrls) {
      const urls =
        typeof req.body.galleryUrls === "string"
          ? JSON.parse(req.body.galleryUrls)
          : req.body.galleryUrls;
      const urlImages = urls.map((url) => ({
        url,
        publicId: "",
        storage: "external",
      }));
      galleryImages = [...urlImages, ...galleryImages];
    }

    const parsedSizes =
      typeof sizes === "string" ? JSON.parse(sizes) : sizes || ["One Size"];
    const parsedFabricDetails = parseStringArray(fabricDetails, []);
    const { shippingDimensions, weightGrams } = parseShippingSpecs(
      req.body,
      DEFAULT_WEIGHT_BY_TYPE.product
    );

    const product = await Product.create({
      name: name.trim(),
      subName: subName?.trim() || "",
      skuCode: skuCode?.trim() || "",
      category,
      price: Number(price),
      compareAt: Number(compareAt) || 0,
      stock: Number(stock) || 0,
      sizes: parsedSizes,
      fitFabricTitle: fitFabricTitle?.trim() || "FIT & FABRIC COMBED COTTON",
      fabricDetails: parsedFabricDetails,
      weightGrams,
      shippingDimensions,
      image: imageData,
      images: galleryImages,
      isActive: parseBool(isActive, true),
    });

    const populated = await product.populate("category", "name _id");

    return res.status(201).json({
      success: true,
      message: "Product created successfully",
      data: populated,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// GET ALL PRODUCTS
export const getAllProducts = async (req, res) => {
  try {
    const filter = { isDeleted: false };

    if (req.query.category && req.query.category !== "All") {
      if (!mongoose.Types.ObjectId.isValid(req.query.category)) {
        return res
          .status(400)
          .json({ success: false, message: "Invalid category ID" });
      }
      filter.category = req.query.category;
    }

    if (req.query.isActive === "true" || req.query.isActive === "false") {
      filter.isActive = req.query.isActive === "true";
    }

    if (req.query.search?.trim()) {
      const regex = new RegExp(escapeRegex(req.query.search.trim()), "i");
      filter.$or = [{ name: regex }, { subName: regex }, { skuCode: regex }];
    }

    if (req.query.all === "true") {
      const products = await Product.find(filter)
        .populate("category", "name _id")
        .sort({ createdAt: -1 });

      return res.status(200).json({
        success: true,
        count: products.length,
        total: products.length,
        page: 1,
        limit: products.length,
        totalPages: 1,
        data: products,
      });
    }

    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 10));
    const skip = (page - 1) * limit;

    const [products, total] = await Promise.all([
      Product.find(filter)
        .populate("category", "name _id")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Product.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      count: products.length,
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
      data: products,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// GET PRODUCT BY ID
export const getProductById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid product ID" });
    }

    const product = await Product.findOne({ _id: id, isDeleted: false }).populate(
      "category",
      "name _id"
    );

    if (!product) {
      return res
        .status(404)
        .json({ success: false, message: "Product not found" });
    }

    return res.status(200).json({ success: true, data: product });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// UPDATE PRODUCT
export const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid product ID" });
    }

    const product = await Product.findOne({ _id: id, isDeleted: false });
    if (!product) {
      return res
        .status(404)
        .json({ success: false, message: "Product not found" });
    }

    const {
      name,
      subName,
      skuCode,
      category,
      price,
      compareAt,
      stock,
      sizes,
      fitFabricTitle,
      fabricDetails,
      isActive,
    } = req.body;

    if (category !== undefined) {
      if (!mongoose.Types.ObjectId.isValid(category)) {
        return res
          .status(400)
          .json({ success: false, message: "Valid category ID is required" });
      }
      const categoryExists = await Category.findOne({
        _id: category,
        isDeleted: false,
      });
      if (!categoryExists) {
        return res
          .status(404)
          .json({ success: false, message: "Category not found" });
      }
      product.category = category;
    }

    if (name !== undefined) product.name = name.trim();
    if (subName !== undefined) product.subName = subName.trim();
    if (skuCode !== undefined) product.skuCode = skuCode.trim();
    if (price !== undefined) product.price = Number(price);
    if (compareAt !== undefined) product.compareAt = Number(compareAt) || 0;
    if (stock !== undefined) product.stock = Number(stock);
    if (isActive !== undefined) product.isActive = parseBool(isActive, product.isActive);
    if (sizes !== undefined) {
      product.sizes =
        typeof sizes === "string" ? JSON.parse(sizes) : sizes;
    }
    if (fitFabricTitle !== undefined) {
      product.fitFabricTitle = String(fitFabricTitle).trim() || "FIT & FABRIC COMBED COTTON";
    }
    if (fabricDetails !== undefined) {
      product.fabricDetails = parseStringArray(fabricDetails, []);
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
        product.weightGrams || DEFAULT_WEIGHT_BY_TYPE.product,
        product.shippingDimensions || undefined
      );
      product.shippingDimensions = shippingDimensions;
      product.weightGrams = weightGrams;
    }

    // Handle new main image
    if (req.files?.image?.[0]) {
      const uploaded = await uploadFile(req.files.image[0]);
      product.image = {
        url: uploaded.url,
        publicId: uploaded.publicId,
        storage: uploaded.storage,
      };
    } else if (req.body.imageUrl !== undefined) {
      product.image = {
        url: req.body.imageUrl,
        publicId: "",
        storage: req.body.imageUrl ? "external" : "",
      };
    }

    // Handle gallery images (kept URLs + newly uploaded files)
    let nextGallery = product.images;
    if (req.body.galleryUrls !== undefined) {
      const urls =
        typeof req.body.galleryUrls === "string"
          ? JSON.parse(req.body.galleryUrls)
          : req.body.galleryUrls;
      nextGallery = urls.map((url) => ({
        url,
        publicId: "",
        storage: "external",
      }));
    }
    if (req.files?.images?.length) {
      const uploads = await Promise.all(
        req.files.images.map((f) => uploadFile(f))
      );
      const newGallery = uploads.map((u) => ({
        url: u.url,
        publicId: u.publicId,
        storage: u.storage,
      }));
      nextGallery = [...nextGallery, ...newGallery];
    }
    if (req.body.galleryUrls !== undefined || req.files?.images?.length) {
      product.images = nextGallery;
    }

    await product.save();
    const updated = await product.populate("category", "name _id");

    return res.status(200).json({
      success: true,
      message: "Product updated successfully",
      data: updated,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// SOFT DELETE PRODUCT
export const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid product ID" });
    }

    const product = await Product.findByIdAndUpdate(
      id,
      { $set: { isDeleted: true } },
      { returnDocument: "after" }
    );

    if (!product) {
      return res
        .status(404)
        .json({ success: false, message: "Product not found" });
    }

    return res.status(200).json({
      success: true,
      message: "Product deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// TOGGLE PRODUCT ACTIVE STATUS (true <-> false)
export const toggleProductStatus = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid product ID" });
    }

    const product = await Product.findOne({ _id: id, isDeleted: false });
    if (!product) {
      return res
        .status(404)
        .json({ success: false, message: "Product not found" });
    }

    product.isActive = !product.isActive;
    await product.save();

    return res.status(200).json({
      success: true,
      message: `Product ${product.isActive ? "activated" : "deactivated"} successfully`,
      data: product,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
