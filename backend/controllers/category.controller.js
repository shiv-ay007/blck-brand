
import mongoose from "mongoose";
import Category from "../models/category.model.js";
import Product from "../models/product.model.js";

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const COLLECTION_ORDER_PATTERNS = [/art\s*of\s*sock/i, /colou?r\s*theory/i, /bamboo/i];

const sortCategoriesBySequence = (list) =>
  [...list].sort((a, b) => {
    const idxA = COLLECTION_ORDER_PATTERNS.findIndex((re) => re.test(a?.name || ""));
    const idxB = COLLECTION_ORDER_PATTERNS.findIndex((re) => re.test(b?.name || ""));
    const rankA = idxA === -1 ? COLLECTION_ORDER_PATTERNS.length : idxA;
    const rankB = idxB === -1 ? COLLECTION_ORDER_PATTERNS.length : idxB;
    return rankA - rankB;
  });

// CREATE CATEGORY
export const createCategory = async (req, res) => {
  try {
    const { name, description } = req.body;

    if (!name?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Category name is required",
      });
    }

    const category = await Category.create({ name, description });

    return res.status(201).json({
      success: true,
      message: "Category created successfully",
      data: category,
    });
  } catch (error) {
    return res.status(error.code === 11000 ? 409 : 500).json({
      success: false,
      message: error.code === 11000
        ? "Category name already exists"
        : error.message,
    });
  }
};

// GET ALL CATEGORIES
export const getAllCategories = async (req, res) => {
  try {
    const filter = { isDeleted: false };

    if (req.query.isActive === "true" || req.query.isActive === "false") {
      filter.isActive = req.query.isActive === "true";
    }

    if (req.query.search?.trim()) {
      const regex = new RegExp(escapeRegex(req.query.search.trim()), "i");
      filter.$or = [{ name: regex }, { description: regex }];
    }

    if (req.query.all === "true") {
      const rawCategories = await Category.find(filter).sort({ createdAt: 1 }).lean();
      const categories = sortCategoriesBySequence(rawCategories);
      return res.status(200).json({
        success: true,
        count: categories.length,
        total: categories.length,
        page: 1,
        limit: categories.length,
        totalPages: 1,
        data: categories,
      });
    }

    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 10));
    const skip = (page - 1) * limit;

    const [categories, total] = await Promise.all([
      Category.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
      Category.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      count: categories.length,
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
      data: categories,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET ACTIVE CATEGORIES WITH POPULATED ACTIVE PRODUCTS (Storefront)
export const getActiveCategoriesWithProducts = async (_req, res) => {
  try {
    const rawCategories = await Category.find({
      isActive: true,
      isDeleted: false,
    })
      .sort({ createdAt: 1 })
      .lean();
    const categories = sortCategoriesBySequence(rawCategories);

    const categoryIds = categories.map((cat) => cat._id);

    const products = await Product.find({
      category: { $in: categoryIds },
      isActive: true,
      isDeleted: false,
    })
      .populate("category", "name _id")
      .sort({ createdAt: -1 })
      .lean();

    const productsByCategory = new Map();
    for (const product of products) {
      const catId = String(product.category?._id || product.category);
      if (!productsByCategory.has(catId)) {
        productsByCategory.set(catId, []);
      }
      productsByCategory.get(catId).push(product);
    }

    const data = categories
      .map((cat) => {
        const catProducts = productsByCategory.get(String(cat._id)) || [];
        return {
          ...cat,
          productCount: catProducts.length,
          products: catProducts,
        };
      })
      .filter((cat) => cat.products.length > 0);

    return res.status(200).json({
      success: true,
      count: data.length,
      data,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET CATEGORY BY ID
export const getCategoryById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid category ID",
      });
    }

    const filter = { _id: id , isDeleted : false };

    if (req.query.isActive === "true" || req.query.isActive === "false") {
      filter.isActive = req.query.isActive === "true";
    }

    const category = await Category.findOne(filter);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: category,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// UPDATE CATEGORY
export const updateCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid category ID",
      });
    }

    const updateData = {};

    if (name !== undefined) {
      if (!name.trim()) {
        return res.status(400).json({
          success: false,
          message: "Category name cannot be empty",
        });
      }

      updateData.name = name;
    }

    if (description !== undefined) {
      updateData.description = description;
    }

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No fields provided for update",
      });
    }

    const category = await Category.findByIdAndUpdate(
      id,
      { $set: updateData },
      { returnDocument: "after", runValidators: true }
    );

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Category updated successfully",
      data: category,
    });
  } catch (error) {
    return res.status(error.code === 11000 ? 409 : 500).json({
      success: false,
      message: error.code === 11000
        ? "Category name already exists"
        : error.message,
    });
  }
};

// SOFT DELETE CATEGORY
export const deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid category ID",
      });
    }

    const category = await Category.findByIdAndUpdate(
      id,
      { $set: { isDeleted: true } },
      { returnDocument: "after" }
    );

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Category deleted successfully",
      data: category,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// TOGGLE CATEGORY STATUS
export const toggleCategoryStatus = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid category ID",
      });
    }

    const category = await Category.findById(id);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found",
      });
    }

    category.isActive = !category.isActive;
    await category.save();

    return res.status(200).json({
      success: true,
      message: `Category ${category.isActive ? "activated" : "deactivated"} successfully`,
      data: category,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
