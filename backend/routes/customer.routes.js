import express from "express";
import protect from "../middlewares/auth.middleware.js";
import protectCustomer from "../middlewares/customerAuth.middleware.js";
import {
  saveCustomer,
  loginCustomer,
  getCustomerProfile,
  updateCustomerProfile,
  addShippingAddress,
  deleteShippingAddress,
  getAllCustomers,
  toggleCustomerStatus,
} from "../controllers/customer.controller.js";

const router = express.Router();

// Public storefront customer routes
router.post("/save", saveCustomer);
router.post("/login", loginCustomer);

// Protected customer routes
router.get("/profile", protectCustomer, getCustomerProfile);
router.patch("/profile", protectCustomer, updateCustomerProfile);
router.post("/addresses", protectCustomer, addShippingAddress);
router.delete("/addresses/:addressId", protectCustomer, deleteShippingAddress);

// Protected admin routes
router.get("/", protect, getAllCustomers);
router.patch("/:id/status", protect, toggleCustomerStatus);

export default router;
