import express from "express";
import authRoutes from "./auth.routes.js";
import bannerRoutes from "./banner.routes.js";
import galleryRoutes from "./gallery.routes.js";
import blogRoutes from "./blog.routes.js";
import categoryRoutes from "./category.routes.js";
import productRoutes from "./product.routes.js";
import comboPairRoutes from "./comboPair.routes.js";
import bundleComboRoutes from "./bundleCombo.routes.js";
import customerRoutes from "./customer.routes.js";
import discountRoutes from "./discount.routes.js";
import orderRoutes from "./order.routes.js";
import dashboardRoutes from "./dashboard.routes.js";
import enquiryRoutes from "./enquiry.routes.js";
import returnRoutes from "./return.routes.js";
import paymentRoutes from "./payment.routes.js";
import shippingRoutes from "./shipping.routes.js";
import whatsappRoutes from "./whatsapp.routes.js";

const router = express.Router();

router.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "BLCK API is active",
    health: "/api/health",
  });
});

router.use("/auth", authRoutes);
router.use("/banners", bannerRoutes);
router.use("/gallery", galleryRoutes);
router.use("/blogs", blogRoutes);
router.use("/categories", categoryRoutes);
router.use("/products", productRoutes);
router.use("/combo-pairs", comboPairRoutes);
router.use("/bundle-combos", bundleComboRoutes);
router.use("/customers", customerRoutes);
router.use("/discounts", discountRoutes);
router.use("/orders", orderRoutes);
router.use("/returns", returnRoutes);
router.use("/payments", paymentRoutes);
router.use("/shipping", shippingRoutes);
router.use("/dashboard", dashboardRoutes);
router.use("/enquiries", enquiryRoutes);
router.use("/whatsapp", whatsappRoutes);

export default router;