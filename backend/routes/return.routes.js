import express from "express";
import protect from "../middlewares/auth.middleware.js";
import protectCustomer from "../middlewares/customerAuth.middleware.js";
import {
  approveReturn,
  createReturnRequest,
  getAdminReturns,
  getMyReturns,
  initiateReturnRefund,
  markReturnReceived,
  rejectReturn,
  trackAdminReturn,
  trackMyReturn,
} from "../controllers/return.controller.js";

const router = express.Router();

router.get("/my", protectCustomer, getMyReturns);
router.post("/", protectCustomer, createReturnRequest);
router.get("/", protect, getAdminReturns);
router.get("/:id/track", protectCustomer, trackMyReturn);
router.post("/:id/approve", protect, approveReturn);
router.post("/:id/reject", protect, rejectReturn);
router.post("/:id/received", protect, markReturnReceived);
router.post("/:id/refund", protect, initiateReturnRefund);
router.get("/:id/track/admin", protect, trackAdminReturn);

export default router;
