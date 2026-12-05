import express from "express";
import upload from "../middlewares/uplaod.middleware.js";
import {
  createProduct,
  getAllProducts,
  getProductById,
  updateProduct,
  deleteProduct,
  toggleProductVisibility,
} from "../controllers/product.controller.js";

const router = express.Router();

// multer: accept image (single) + images (gallery, max 10)
const productUpload = upload.fields([
  { name: "image", maxCount: 1 },
  { name: "images", maxCount: 10 },
]);

router.post("/", productUpload, createProduct);
router.get("/", getAllProducts);
router.get("/:id", getProductById);
router.put("/:id", productUpload, updateProduct);
router.delete("/:id", deleteProduct);
router.patch("/:id/toggle-visibility", toggleProductVisibility);

export default router;
