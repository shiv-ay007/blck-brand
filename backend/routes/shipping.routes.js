import express from "express";
import { checkDeliveryServiceability } from "../controllers/shipping.controller.js";

const router = express.Router();

router.get("/serviceability/:pincode", checkDeliveryServiceability);

export default router;
