import express from "express";

import {
  createCategory,
  getAllCategories,
  getActiveCategoriesWithProducts,
  getCategoryById,
  updateCategory,
  deleteCategory,
  toggleCategoryStatus,
} from "../controllers/category.controller.js";

const router = express.Router();

router.post("/", createCategory);

router.get("/", getAllCategories);
router.get("/with-products", getActiveCategoriesWithProducts);
router.get("/:id", getCategoryById);

router.put("/:id", updateCategory);
router.delete("/:id", deleteCategory);

router.patch("/:id/toggle-status", toggleCategoryStatus);

export default router;