import mongoose from "mongoose";
import Counter from "./counter.model.js";

const shippingAddressSchema = new mongoose.Schema(
  {
    label: {
      type: String,
      trim: true,
      default: "Home",
    },
    pincode: {
      type: String,
      required: true,
      trim: true,
    },
    city: {
      type: String,
      required: true,
      trim: true,
    },
    state: {
      type: String,
      required: true,
      trim: true,
    },
    address: {
      type: String,
      required: true,
      trim: true,
    },
    apartment: {
      type: String,
      trim: true,
      default: "",
    },
    country: {
      type: String,
      trim: true,
      default: "India",
    },
    isDefault: {
      type: Boolean,
      default: false,
    },
  },
  { _id: true, timestamps: true }
);

const customerSchema = new mongoose.Schema(
  {
    customerId: {
      type: String,
      unique: true,
      index: true,
    },
    firstName: {
      type: String,
      required: true,
      trim: true,
    },
    lastName: {
      type: String,
      required: true,
      trim: true,
    },
    name: {
      type: String,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    phone: {
      type: String,
      required: true,
      trim: true,
    },
    shippingAddresses: {
      type: [shippingAddressSchema],
      default: [],
    },
    totalOrders: {
      type: Number,
      default: 0,
      min: 0,
    },
    totalSpent: {
      type: Number,
      default: 0,
      min: 0,
    },
    lastOrderAt: {
      type: Date,
      default: null,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    activeBuyer: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

// Auto-generate serial unique customerId starting from cust-100 & sync full name
customerSchema.pre("save", async function () {
  this.name = `${this.firstName || ""} ${this.lastName || ""}`.trim();

  if (!this.customerId) {
    const counter = await Counter.findOneAndUpdate(
      { _id: "customerId" },
      { $inc: { seq: 1 } },
      { new: true, upsert: true }
    );
    const serialNumber = 99 + counter.seq; // 1 -> cust-100, 2 -> cust-101, ...
    this.customerId = `cust-${serialNumber}`;
  }
});

const Customer = mongoose.model("Customer", customerSchema);

export default Customer;
