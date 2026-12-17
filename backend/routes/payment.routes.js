import express from "express";
import protect from "../middlewares/auth.middleware.js";
import { getAdminPayments } from "../controllers/payment.controller.js";

const router = express.Router();

router.get("/", protect, getAdminPayments);

export default router;
