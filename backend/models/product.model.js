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

    status: {
      type: String,
      enum: ["Active", "Hidden", "Out of Stock"],
      default: "Active",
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

// Auto-set status based on stock before save
productSchema.pre("save", function () {
  if (this.isModified("stock") && this.status !== "Hidden") {
    this.status = this.stock > 0 ? "Active" : "Out of Stock";
  }
});

const Product = mongoose.model("Product", productSchema);

export default Product;
