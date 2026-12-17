import express from "express";
import protect from "../middlewares/auth.middleware.js";
import {
  createEnquiry,
  getAllEnquiries,
  updateEnquiryStatus,
  deleteEnquiry,
} from "../controllers/enquiry.controller.js";

const router = express.Router();

// Public Contact Us submission
router.post("/", createEnquiry);

// Admin Enquiries management
router.get("/", protect, getAllEnquiries);
router.patch("/:id/status", protect, updateEnquiryStatus);
router.delete("/:id", protect, deleteEnquiry);

export default router;
