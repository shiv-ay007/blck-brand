import express from "express";
import protect from "../middlewares/auth.middleware.js";
import protectCustomer from "../middlewares/customerAuth.middleware.js";
import {
  createCheckoutSession,
  verifyPaymentAndCreateOrder,
  getMyOrders,
  trackMyOrder,
  getAdminOrders,
  getAdminOrderById,
  shipOrderToDelhivery,
  trackAdminOrder,
  updateAdminOrderStatus,
} from "../controllers/order.controller.js";

import {
  createShopfloSession,
  getCheckoutMode,
  getPublicOrderSummary,
  syncShopfloCatalogAdmin,
} from "../controllers/shopflo.controller.js";

const router = express.Router();

// Storefront Checkout Mode & Shopflo V2 Token + Public Order Summary
router.get("/checkout/mode", getCheckoutMode);
router.post("/checkout/shopflo-session", createShopfloSession);
router.get("/public-summary/:orderNumber", getPublicOrderSummary);

// Customer Checkout & My Orders (Protected by Customer JWT)
router.post("/checkout/razorpay-order", protectCustomer, createCheckoutSession);
router.post("/checkout/verify-payment", protectCustomer, verifyPaymentAndCreateOrder);
router.get("/my-orders", protectCustomer, getMyOrders);
router.get("/my-orders/:id/track", protectCustomer, trackMyOrder);

// Admin Order Management, Shopflo Catalog Sync & Delhivery Dispatch (Protected by Admin JWT)
router.post("/shopflo/sync-catalog", protect, syncShopfloCatalogAdmin);
router.get("/", protect, getAdminOrders);
router.get("/:id", protect, getAdminOrderById);
router.post("/:id/ship", protect, shipOrderToDelhivery);
router.get("/:id/track", protect, trackAdminOrder);
router.patch("/:id/status", protect, updateAdminOrderStatus);

export default router;
