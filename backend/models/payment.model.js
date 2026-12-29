import mongoose from "mongoose";

const refundSchema = new mongoose.Schema(
  {
    razorpayRefundId: { type: String, required: true },
    amountPaise: { type: Number, required: true, min: 1 },
    status: {
      type: String,
      enum: ["Pending", "Processed", "Failed"],
      default: "Pending",
    },
    reason: { type: String, trim: true, default: "" },
    initiatedAt: { type: Date, default: Date.now },
    processedAt: { type: Date, default: null },
    failureReason: { type: String, trim: true, default: "" },
  },
  { _id: false }
);

const paymentSchema = new mongoose.Schema(
  {
    order: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Order",
      required: true,
      index: true,
    },
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Customer",
      required: true,
      index: true,
    },
    orderNumber: { type: String, required: true, index: true },
    customerSnapshot: {
      name: { type: String, trim: true, default: "" },
      email: { type: String, trim: true, lowercase: true, default: "" },
      phone: { type: String, trim: true, default: "" },
    },
    gateway: { type: String, default: "Razorpay" },
    method: { type: String, default: "Razorpay Prepaid" },
    amountPaise: { type: Number, required: true, min: 1 },
    currency: { type: String, default: "INR" },
    status: {
      type: String,
      enum: ["Paid", "COD", "Partially Refunded", "Refunded"],
      default: "Paid",
      index: true,
    },
    razorpayOrderId: { type: String, required: true, index: true },
    razorpayPaymentId: { type: String, required: true, unique: true, index: true },
    isDummyMode: { type: Boolean, default: false },
    paidAt: { type: Date, default: Date.now },
    refunds: { type: [refundSchema], default: [] },
  },
  { timestamps: true }
);

const Payment = mongoose.model("Payment", paymentSchema);

export default Payment;
