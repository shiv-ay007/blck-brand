import mongoose from "mongoose";

const gallerySchema = new mongoose.Schema(
  {
    media: {
      url: { type: String, required: [true, "Gallery file is required"] },
      publicId: { type: String, default: "" },
      storage: { type: String, default: "" },
    },

    type: {
      type: String,
      enum: ["image", "video"],
      required: [true, "Media type is required"],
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

gallerySchema.index({ isDeleted: 1, createdAt: -1 });

const Gallery = mongoose.model("Gallery", gallerySchema);

export default Gallery;
