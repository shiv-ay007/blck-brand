import mongoose from "mongoose";
import Counter from "./counter.model.js";

const orderItemSchema = new mongoose.Schema(
  {
    itemId: {
      type: String,
      required: true,
    },
    itemType: {
      type: String,
      enum: ["product", "comboPair", "bundleCombo"],
      default: "product",
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    image: {
      type: String,
      default: "",
    },
    size: {
      type: String,
      default: "Free Size",
    },
    qty: {
      type: Number,
      required: true,
      min: 1,
    },
    unitPrice: {
      type: Number,
      required: true,
      min: 0,
    },
    lineTotal: {
      type: Number,
      required: true,
      min: 0,
    },
    weightGrams: {
      type: Number,
      required: true,
      min: 1,
    },
    shippingDimensions: {
      lengthCm: { type: Number, default: 25, min: 1 },
      widthCm: { type: Number, default: 15, min: 1 },
      heightCm: { type: Number, default: 10, min: 1 },
    },
    selectedItems: {
      type: [
        {
          productId: { type: String, default: "" },
          name: { type: String, trim: true, default: "" },
          skuCode: { type: String, trim: true, default: "" },
          categoryName: { type: String, trim: true, default: "" },
          image: { type: String, default: "" },
          qty: { type: Number, default: 1, min: 1 },
        },
      ],
      default: [],
    },
  },
  { _id: false }
);

const trackingEventSchema = new mongoose.Schema(
  {
    status: {
      type: String,
      required: true,
      trim: true,
    },
    location: {
      type: String,
      default: "",
      trim: true,
    },
    remarks: {
      type: String,
      default: "",
      trim: true,
    },
    timestamp: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    orderNumber: {
      type: String,
      unique: true,
      index: true,
    },
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Customer",
      required: true,
      index: true,
    },
    customerSnapshot: {
      firstName: { type: String, trim: true, default: "" },
      lastName: { type: String, trim: true, default: "" },
      name: { type: String, trim: true, default: "" },
      email: { type: String, trim: true, lowercase: true, default: "" },
      phone: { type: String, trim: true, default: "" },
    },
    shippingAddress: {
      label: { type: String, default: "Home" },
      pincode: { type: String, required: true, trim: true },
      city: { type: String, required: true, trim: true },
      state: { type: String, required: true, trim: true },
      address: { type: String, required: true, trim: true },
      apartment: { type: String, trim: true, default: "" },
      country: { type: String, trim: true, default: "India" },
    },
    items: {
      type: [orderItemSchema],
      required: true,
    },
    totalWeightGrams: {
      type: Number,
      required: true,
      min: 100,
    },
    shippingDimensions: {
      lengthCm: { type: Number, default: 25, min: 1 },
      widthCm: { type: Number, default: 15, min: 1 },
      heightCm: { type: Number, default: 10, min: 1 },
    },
    pricing: {
      subtotal: { type: Number, required: true, min: 0 },
      discountCode: { type: String, default: null },
      discountAmount: { type: Number, default: 0, min: 0 },
      shippingFee: { type: Number, default: 0, min: 0 },
      total: { type: Number, required: true, min: 0 },
    },
    payment: {
      gateway: {
        type: String,
        default: "Razorpay",
      },
      status: {
        type: String,
        enum: ["Paid", "COD", "Pending"],
        required: true,
        default: "Paid",
      },
      razorpayOrderId: {
        type: String,
        required: true,
        index: true,
      },
      razorpayPaymentId: {
        type: String,
        required: true,
        unique: true,
      },
      razorpaySignature: {
        type: String,
        default: "",
      },
      method: {
        type: String,
        default: "Prepaid (Razorpay)",
      },
      paidAt: {
        type: Date,
        default: Date.now,
      },
      isDummyMode: {
        type: Boolean,
        default: false,
      },
    },
    shopflo: {
      orderId: { type: String, default: "", index: true },
      checkoutId: { type: String, default: "", index: true },
      checkoutToken: { type: String, default: "" },
      sessionId: { type: String, default: "" },
      gateway: { type: String, default: "" },
      noteAttributes: { type: Array, default: [] },
    },
    orderStatus: {
      type: String,
      enum: [
        "Confirmed",
        "Processing",
        "Shipped",
        "In Transit",
        "Out for Delivery",
        "Delivered",
        "Cancelled",
      ],
      default: "Confirmed",
      index: true,
    },
    deliveredAt: {
      type: Date,
      default: null,
    },
    delhivery: {
      isShipped: { type: Boolean, default: false },
      awb: { type: String, default: "", index: true },
      courierName: { type: String, default: "Delhivery" },
      status: { type: String, default: "Pending Dispatch" },
      location: { type: String, default: "" },
      pickupLocation: { type: String, default: "" },
      weightGrams: { type: Number, default: 100 },
      dimensions: {
        lengthCm: { type: Number, default: 25 },
        widthCm: { type: Number, default: 15 },
        heightCm: { type: Number, default: 10 },
      },
      expectedDelivery: { type: String, default: "" },
      shippedAt: { type: Date, default: null },
      lastTrackedAt: { type: Date, default: null },
      isDummyMode: { type: Boolean, default: false },
      trackingHistory: {
        type: [trackingEventSchema],
        default: [],
      },
      rawResponse: {
        type: mongoose.Schema.Types.Mixed,
        default: null,
      },
    },
  },
  { timestamps: true }
);

orderSchema.pre("save", async function () {
  if (!this.orderNumber) {
    const counter = await Counter.findOneAndUpdate(
      { _id: "orderNumber" },
      { $inc: { seq: 1 } },
      { new: true, upsert: true }
    );
    const serial = 1000 + counter.seq; // BLCK-1001, BLCK-1002, ...
    this.orderNumber = `BLCK-${serial}`;
  }
});

const Order = mongoose.model("Order", orderSchema);

export default Order;
