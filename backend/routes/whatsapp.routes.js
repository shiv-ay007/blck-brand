import express from "express";
import protect from "../middlewares/auth.middleware.js";
import {
  getAdminAbandonedCarts,
  getRecoveryCartByToken,
  sendManualAbandonedReminder,
  sendTestAiSensyMessage,
  triggerDueAbandonedCartsNow,
  upsertAbandonedCart,
} from "../controllers/whatsapp.controller.js";

const router = express.Router();

// Storefront abandoned-cart tracking & recovery link
router.post("/abandoned-cart", upsertAbandonedCart);
router.get("/recover/:token", getRecoveryCartByToken);

// Admin WhatsApp / AiSensy monitoring & manual dispatch
router.get("/abandoned-carts", protect, getAdminAbandonedCarts);
router.post("/abandoned-carts/:id/remind", protect, sendManualAbandonedReminder);
router.post("/run-due", protect, triggerDueAbandonedCartsNow);
router.post("/test", protect, sendTestAiSensyMessage);

export default router;
