import mongoose from "mongoose";

const blogSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Blog title is required"],
      trim: true,
    },

    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },

    excerpt: {
      type: String,
      trim: true,
      default: "",
    },

    description: {
      type: String,
      required: [true, "Blog description is required"],
      trim: true,
    },

    coverImage: {
      url: { type: String, default: "" },
      publicId: { type: String, default: "" },
      storage: { type: String, default: "" },
    },

    category: {
      type: String,
      trim: true,
      default: "Editorial",
    },

    author: {
      type: String,
      trim: true,
      default: "BLCK Editorial",
    },

    tags: {
      type: [String],
      default: [],
    },

    publishedDate: {
      type: Date,
      default: Date.now,
    },

    readTime: {
      type: String,
      trim: true,
      default: "3 min read",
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

blogSchema.index({ isDeleted: 1, publishedDate: -1, createdAt: -1 });

const Blog = mongoose.model("Blog", blogSchema);

export default Blog;
