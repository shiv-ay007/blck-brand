import express from "express";
import {
  handleDelhiveryWebhook,
  handleRazorpayWebhook,
} from "../controllers/webhook.controller.js";
import { handleShopfloOrderWebhook } from "../controllers/shopflo.controller.js";

const router = express.Router();

router.post("/delhivery", handleDelhiveryWebhook);
router.post("/razorpay", handleRazorpayWebhook);
router.post("/shopflo/order", handleShopfloOrderWebhook);

export default router;
