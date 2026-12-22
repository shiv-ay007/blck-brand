import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Product name is required"],
      trim: true,
    },

    subName: {
      type: String,
      trim: true,
      default: "",
    },

    skuCode: {
      type: String,
      trim: true,
      uppercase: true,
      default: "",
    },

    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: [true, "Category is required"],
    },

    price: {
      type: Number,
      required: [true, "Price is required"],
      min: [0, "Price cannot be negative"],
    },

    compareAt: {
      type: Number,
      default: 0,
      min: 0,
    },

    stock: {
      type: Number,
      required: [true, "Stock is required"],
      min: [0, "Stock cannot be negative"],
      default: 0,
    },

    sizes: {
      type: [String],
      default: ["One Size"],
    },

    fitFabricTitle: {
      type: String,
      trim: true,
      default: "FIT & FABRIC COMBED COTTON",
    },

    fabricDetails: {
      type: [String],
      default: [],
    },

    weightGrams: {
      type: Number,
      default: 100,
      min: [10, "Weight cannot be less than 10g"],
    },

    shippingDimensions: {
      lengthCm: { type: Number, default: 25, min: 1 },
      widthCm: { type: Number, default: 15, min: 1 },
      heightCm: { type: Number, default: 10, min: 1 },
    },

    image: {
      url: { type: String, default: "" },
      publicId: { type: String, default: "" },
      storage: { type: String, default: "" },
    },

    images: [
      {
        url: { type: String },
        publicId: { type: String },
        storage: { type: String },
      },
    ],

    isActive: {
      type: Boolean,
      required: true,
      default: true,
    },

    salesCount: {
      type: Number,
      default: 0,
    },

    isDeleted: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

const Product = mongoose.model("Product", productSchema);

export default Product;
