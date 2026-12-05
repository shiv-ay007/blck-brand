import mongoose from "mongoose";
import Product from "../models/product.model.js";
import Category from "../models/category.model.js";
import { uploadFile } from "../services/storage.service.js";

// CREATE PRODUCT
export const createProduct = async (req, res) => {
  try {
    const { name, subName, category, price, compareAt, stock, sizes, status } =
      req.body;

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
    } else if (req.body.galleryUrls) {
      // comma-separated URLs or JSON array
      const urls =
        typeof req.body.galleryUrls === "string"
          ? JSON.parse(req.body.galleryUrls)
          : req.body.galleryUrls;
      galleryImages = urls.map((url) => ({
        url,
        publicId: "",
        storage: "external",
      }));
    }

    const parsedSizes =
      typeof sizes === "string" ? JSON.parse(sizes) : sizes || ["One Size"];

    const product = await Product.create({
      name: name.trim(),
      subName: subName?.trim() || "",
      category,
      price: Number(price),
      compareAt: Number(compareAt) || 0,
      stock: Number(stock) || 0,
      sizes: parsedSizes,
      image: imageData,
      images: galleryImages,
      status: status || (Number(stock) > 0 ? "Active" : "Out of Stock"),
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

    if (req.query.category) {
      if (!mongoose.Types.ObjectId.isValid(req.query.category)) {
        return res
          .status(400)
          .json({ success: false, message: "Invalid category ID" });
      }
      filter.category = req.query.category;
    }

    if (req.query.status) {
      filter.status = req.query.status;
    }

    const products = await Product.find(filter)
      .populate("category", "name _id")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: products.length,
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

    const { name, subName, category, price, compareAt, stock, sizes, status } =
      req.body;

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
    if (price !== undefined) product.price = Number(price);
    if (compareAt !== undefined) product.compareAt = Number(compareAt) || 0;
    if (stock !== undefined) product.stock = Number(stock);
    if (status !== undefined) product.status = status;
    if (sizes !== undefined) {
      product.sizes =
        typeof sizes === "string" ? JSON.parse(sizes) : sizes;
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
        storage: "external",
      };
    }

    // Handle new gallery images (append)
    if (req.files?.images?.length) {
      const uploads = await Promise.all(
        req.files.images.map((f) => uploadFile(f))
      );
      const newGallery = uploads.map((u) => ({
        url: u.url,
        publicId: u.publicId,
        storage: u.storage,
      }));
      product.images = [...product.images, ...newGallery];
    } else if (req.body.galleryUrls !== undefined) {
      const urls =
        typeof req.body.galleryUrls === "string"
          ? JSON.parse(req.body.galleryUrls)
          : req.body.galleryUrls;
      product.images = urls.map((url) => ({
        url,
        publicId: "",
        storage: "external",
      }));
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

// TOGGLE VISIBILITY (Active <-> Hidden)
export const toggleProductVisibility = async (req, res) => {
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

    product.status = product.status === "Hidden" ? "Active" : "Hidden";
    await product.save();

    return res.status(200).json({
      success: true,
      message: `Product is now ${product.status}`,
      data: product,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
