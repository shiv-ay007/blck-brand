import express from "express";
import authRoutes from "./auth.routes.js";
import bannerRoutes from "./banner.routes.js";
import galleryRoutes from "./gallery.routes.js";
import blogRoutes from "./blog.routes.js";
import categoryRoutes from "./category.routes.js";
import productRoutes from "./product.routes.js";
import comboPairRoutes from "./comboPair.routes.js";
import bundleComboRoutes from "./bundleCombo.routes.js";

const router = express.Router();

router.use("/auth", authRoutes);
router.use("/banners", bannerRoutes);
router.use("/gallery", galleryRoutes);
router.use("/blogs", blogRoutes);
router.use("/categories", categoryRoutes);
router.use("/products", productRoutes);
router.use("/combo-pairs", comboPairRoutes);
router.use("/bundle-combos", bundleComboRoutes);

export default router;