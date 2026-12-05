import mongoose from "mongoose";

const bannerSchema = new mongoose.Schema(
  {
    media: {
      url: { type: String, required: [true, "Banner file is required"] },
      publicId: { type: String, default: "" },
      storage: { type: String, default: "" },
      resourceType: {
        type: String,
        enum: ["image", "video"],
        required: true,
      },
    },

    bannerCoin: {
      type: Boolean,
      required: true,
      default: true,
    },

    order: {
      type: Number,
      required: [true, "Order number is required"],
      default: 0,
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

bannerSchema.index({ isDeleted: 1, order: 1, createdAt: -1 });

const Banner = mongoose.model("Banner", bannerSchema);

export default Banner;
