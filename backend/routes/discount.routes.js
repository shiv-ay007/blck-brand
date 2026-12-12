import express from "express";
import protect from "../middlewares/auth.middleware.js";
import {
  createDiscount,
  getAllDiscounts,
  updateDiscount,
  toggleDiscountStatus,
  deleteDiscount,
  validateDiscount,
} from "../controllers/discount.controller.js";

const router = express.Router();

router.post("/validate", validateDiscount);
router.get("/", protect, getAllDiscounts);
router.post("/", protect, createDiscount);
router.put("/:id", protect, updateDiscount);
router.patch("/:id/toggle-status", protect, toggleDiscountStatus);
router.delete("/:id", protect, deleteDiscount);

export default router;
