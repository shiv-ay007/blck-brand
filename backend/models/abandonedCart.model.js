import mongoose from "mongoose";

const abandonedItemSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    name: { type: String, default: "BLCK Item", trim: true },
    image: { type: String, default: "" },
    size: { type: String, default: "One Size" },
    qty: { type: Number, default: 1, min: 1 },
    unitPrice: { type: Number, default: 0, min: 0 },
    category: { type: String, default: "" },
    detailPath: { type: String, default: "" },
    selectedProductIds: { type: [String], default: [] },
    selectedSocks: {
      type: [
        {
          id: { type: String, default: "" },
          name: { type: String, default: "" },
          image: { type: String, default: "" },
        },
      ],
      default: [],
    },
    customSelectionText: { type: String, default: "" },
  },
  { _id: false }
);

const abandonedCartSchema = new mongoose.Schema(
  {
    recoveryToken: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Customer",
      default: null,
      index: true,
    },
    customerName: { type: String, trim: true, default: "" },
    firstName: { type: String, trim: true, default: "" },
    email: { type: String, trim: true, lowercase: true, default: "" },
    phone: { type: String, trim: true, default: "", index: true },
    items: { type: [abandonedItemSchema], default: [] },
    itemCount: { type: Number, default: 0 },
    subtotal: { type: Number, default: 0 },
    couponCode: { type: String, trim: true, default: "" },
    source: {
      type: String,
      enum: ["checkout_save", "checkout_visit", "razorpay_dismissed"],
      default: "checkout_visit",
    },
    razorpayOrderId: { type: String, default: "" },
    status: {
      type: String,
      enum: ["pending", "reminded", "recovered", "failed", "cancelled"],
      default: "pending",
      index: true,
    },
    lastActivityAt: { type: Date, default: Date.now },
    reminderScheduledFor: { type: Date, default: Date.now, index: true },
    remindedAt: { type: Date, default: null },
    recoveredAt: { type: Date, default: null },
    recoveredOrderNumber: { type: String, default: "" },
    attempts: { type: Number, default: 0 },
    lastError: { type: String, default: "" },
  },
  { timestamps: true }
);

const AbandonedCart = mongoose.model("AbandonedCart", abandonedCartSchema);
export default AbandonedCart;
