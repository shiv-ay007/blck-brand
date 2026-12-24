import mongoose from "mongoose";

const comboPairSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Combo name is required"],
      trim: true,
    },

    subtitle: {
      type: String,
      trim: true,
      default: "",
    },

    description: {
      type: String,
      trim: true,
      default: "",
    },

    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      default: null,
    },

    allowCustomSelection: {
      type: Boolean,
      default: true,
    },

    products: {
      type: [
        {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Product",
          required: true,
        },
      ],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length === 3,
        message: "Exactly 3 products are required for a 3 Combo Pair",
      },
    },

    salePrice: {
      type: Number,
      required: [true, "Sale price is required"],
      min: [0, "Sale price cannot be negative"],
    },

    comparePrice: {
      type: Number,
      default: 0,
      min: [0, "Compare price cannot be negative"],
    },

    weightGrams: {
      type: Number,
      default: 200,
      min: [10, "Weight cannot be less than 10g"],
    },

    shippingDimensions: {
      lengthCm: { type: Number, default: 25, min: 1 },
      widthCm: { type: Number, default: 15, min: 1 },
      heightCm: { type: Number, default: 10, min: 1 },
    },

    isActive: {
      type: Boolean,
      required: true,
      default: true,
    },

    isDeleted: {
      type: Boolean,
      required: true,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

comboPairSchema.index({ isDeleted: 1, createdAt: -1 });

const ComboPair = mongoose.model("ComboPair", comboPairSchema);

export default ComboPair;
