import express from "express";
import {
  handleDelhiveryWebhook,
  handleRazorpayWebhook,
} from "../controllers/webhook.controller.js";

const router = express.Router();

router.post("/delhivery", handleDelhiveryWebhook);
router.post("/razorpay", handleRazorpayWebhook);

export default router;
