import mongoose from "mongoose";
import { randomUUID } from "crypto";

const returnItemSchema = new mongoose.Schema(
  {
    itemId: { type: String, required: true },
    itemType: {
      type: String,
      enum: ["product", "comboPair", "bundleCombo"],
      required: true,
    },
    name: { type: String, required: true },
    image: { type: String, default: "" },
    size: { type: String, default: "Free Size" },
    qty: { type: Number, required: true, min: 1 },
    refundAmount: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const trackingEventSchema = new mongoose.Schema(
  {
    status: { type: String, required: true, trim: true },
    location: { type: String, default: "", trim: true },
    remarks: { type: String, default: "", trim: true },
    timestamp: { type: Date, default: Date.now },
  },
  { _id: false }
);

const returnSchema = new mongoose.Schema(
  {
    returnNumber: {
      type: String,
      unique: true,
      default: () => `RMA-${randomUUID().slice(0, 8).toUpperCase()}`,
      index: true,
    },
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
    items: { type: [returnItemSchema], required: true, validate: [(items) => items.length > 0, "At least one item is required"] },
    amount: { type: Number, required: true, min: 0 },
    reason: { type: String, required: true, trim: true, maxlength: 500 },
    status: {
      type: String,
      enum: [
        "Requested",
        "Approval Processing",
        "Approved",
        "Rejected",
        "Pickup Scheduled",
        "Pickup Failed",
        "In Transit",
        "Received",
        "Refund Processing",
        "Refunded",
      ],
      default: "Requested",
      index: true,
    },
    active: { type: Boolean, default: true },
    adminNote: { type: String, trim: true, default: "" },
    delhivery: {
      awb: { type: String, default: "", index: true },
      status: { type: String, default: "Not Scheduled" },
      pickupLocation: { type: String, default: "" },
      lastTrackedAt: { type: Date, default: null },
      isDummyMode: { type: Boolean, default: false },
      trackingHistory: { type: [trackingEventSchema], default: [] },
      rawResponse: { type: mongoose.Schema.Types.Mixed, default: null },
    },
    refund: {
      status: {
        type: String,
        enum: ["Not Initiated", "Pending", "Processed", "Failed"],
        default: "Not Initiated",
      },
      amount: { type: Number, default: 0, min: 0 },
      gatewayRefundId: { type: String, default: "" },
      initiatedAt: { type: Date, default: null },
      processedAt: { type: Date, default: null },
      failureReason: { type: String, default: "" },
      isDummyMode: { type: Boolean, default: false },
    },
  },
  { timestamps: true }
);

returnSchema.index(
  { order: 1, active: 1 },
  { unique: true, partialFilterExpression: { active: true } }
);

const ReturnRequest = mongoose.model("ReturnRequest", returnSchema);

export default ReturnRequest;
