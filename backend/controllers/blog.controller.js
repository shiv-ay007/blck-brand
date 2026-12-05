import mongoose from "mongoose";
import Blog from "../models/blog.model.js";
import { uploadFile } from "../services/storage.service.js";

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const parseBool = (val, fallback = true) => {
  if (val === undefined || val === null || val === "") return fallback;
  if (typeof val === "boolean") return val;
  return String(val).toLowerCase() === "true";
};

const toSlug = (text) =>
  text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "") || "blog";

const generateUniqueSlug = async (title, excludeId = null) => {
  const base = toSlug(title);
  let candidate = base;
  let counter = 1;

  while (true) {
    const query = { slug: candidate };
    if (excludeId) query._id = { $ne: excludeId };
    const exists = await Blog.exists(query);
    if (!exists) return candidate;
    candidate = `${base}-${counter++}`;
  }
};

const computeReadTime = (text = "") => {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  const mins = Math.max(1, Math.ceil(words / 200));
  return `${mins} min read`;
};

const parseTags = (tags) => {
  if (!tags) return [];
  if (Array.isArray(tags)) return tags.map((t) => String(t).trim()).filter(Boolean);
  if (typeof tags === "string") {
    try {
      const parsed = JSON.parse(tags);
      if (Array.isArray(parsed)) return parsed.map((t) => String(t).trim()).filter(Boolean);
    } catch {
      return tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);
    }
  }
  return [];
};

// CREATE BLOG
export const createBlog = async (req, res) => {
  try {
    const {
      title,
      excerpt,
      description,
      category,
      author,
      tags,
      publishedDate,
      readTime,
      isActive,
      coverImageUrl,
    } = req.body;

    if (!title?.trim()) {
      return res.status(400).json({ success: false, message: "Blog title is required" });
    }

    if (!description?.trim()) {
      return res.status(400).json({ success: false, message: "Blog description is required" });
    }

    let coverImageData = { url: "", publicId: "", storage: "" };
    if (req.file) {
      const uploaded = await uploadFile(req.file);
      coverImageData = {
        url: uploaded.url,
        publicId: uploaded.publicId,
        storage: uploaded.storage,
      };
    } else if (coverImageUrl?.trim()) {
      coverImageData = {
        url: coverImageUrl.trim(),
        publicId: "",
        storage: "external",
      };
    }

    const slug = await generateUniqueSlug(title);
    const parsedDate = publishedDate ? new Date(publishedDate) : new Date();

    const blog = await Blog.create({
      title: title.trim(),
      slug,
      excerpt: excerpt?.trim() || "",
      description: description.trim(),
      coverImage: coverImageData,
      category: category?.trim() || "Editorial",
      author: author?.trim() || "BLCK Editorial",
      tags: parseTags(tags),
      publishedDate: Number.isNaN(parsedDate.getTime()) ? new Date() : parsedDate,
      readTime: readTime?.trim() || computeReadTime(description),
      isActive: parseBool(isActive, true),
    });

    return res.status(201).json({
      success: true,
      message: "Blog created successfully",
      data: blog,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// GET ALL BLOGS
export const getAllBlogs = async (req, res) => {
  try {
    const filter = { isDeleted: false };

    if (req.query.isActive === "true" || req.query.isActive === "false") {
      filter.isActive = req.query.isActive === "true";
    }

    if (req.query.category && req.query.category !== "All") {
      filter.category = req.query.category;
    }

    if (req.query.search?.trim()) {
      const regex = new RegExp(escapeRegex(req.query.search.trim()), "i");
      filter.$or = [
        { title: regex },
        { excerpt: regex },
        { description: regex },
        { author: regex },
        { category: regex },
      ];
    }

    const sortQuery = { publishedDate: -1, createdAt: -1 };

    if (req.query.all === "true") {
      const blogs = await Blog.find(filter).sort(sortQuery);
      return res.status(200).json({
        success: true,
        count: blogs.length,
        total: blogs.length,
        page: 1,
        limit: blogs.length,
        totalPages: 1,
        data: blogs,
      });
    }

    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 10));
    const skip = (page - 1) * limit;

    const [blogs, total] = await Promise.all([
      Blog.find(filter).sort(sortQuery).skip(skip).limit(limit),
      Blog.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      count: blogs.length,
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
      data: blogs,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// GET BLOG BY ID
export const getBlogById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "Invalid blog ID" });
    }

    const blog = await Blog.findOne({ _id: id, isDeleted: false });
    if (!blog) {
      return res.status(404).json({ success: false, message: "Blog not found" });
    }

    return res.status(200).json({ success: true, data: blog });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// UPDATE BLOG
export const updateBlog = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "Invalid blog ID" });
    }

    const blog = await Blog.findOne({ _id: id, isDeleted: false });
    if (!blog) {
      return res.status(404).json({ success: false, message: "Blog not found" });
    }

    const {
      title,
      excerpt,
      description,
      category,
      author,
      tags,
      publishedDate,
      readTime,
      isActive,
      coverImageUrl,
    } = req.body;

    if (title !== undefined) {
      if (!title.trim()) {
        return res.status(400).json({ success: false, message: "Blog title cannot be empty" });
      }
      if (title.trim() !== blog.title) {
        blog.slug = await generateUniqueSlug(title, blog._id);
      }
      blog.title = title.trim();
    }

    if (excerpt !== undefined) blog.excerpt = excerpt.trim();
    if (description !== undefined) {
      if (!description.trim()) {
        return res.status(400).json({ success: false, message: "Blog description cannot be empty" });
      }
      blog.description = description.trim();
      if (!readTime) {
        blog.readTime = computeReadTime(blog.description);
      }
    }

    if (category !== undefined) blog.category = category.trim() || "Editorial";
    if (author !== undefined) blog.author = author.trim() || "BLCK Editorial";
    if (tags !== undefined) blog.tags = parseTags(tags);
    if (publishedDate !== undefined) {
      const parsedDate = new Date(publishedDate);
      if (!Number.isNaN(parsedDate.getTime())) {
        blog.publishedDate = parsedDate;
      }
    }
    if (readTime !== undefined && readTime.trim()) {
      blog.readTime = readTime.trim();
    }
    if (isActive !== undefined) {
      blog.isActive = parseBool(isActive, blog.isActive);
    }

    if (req.file) {
      const uploaded = await uploadFile(req.file);
      blog.coverImage = {
        url: uploaded.url,
        publicId: uploaded.publicId,
        storage: uploaded.storage,
      };
    } else if (coverImageUrl !== undefined) {
      blog.coverImage = {
        url: coverImageUrl.trim(),
        publicId: "",
        storage: coverImageUrl.trim() ? "external" : "",
      };
    }

    await blog.save();

    return res.status(200).json({
      success: true,
      message: "Blog updated successfully",
      data: blog,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// SOFT DELETE BLOG
export const deleteBlog = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "Invalid blog ID" });
    }

    const blog = await Blog.findOneAndUpdate(
      { _id: id, isDeleted: false },
      { $set: { isDeleted: true } },
      { returnDocument: "after" }
    );

    if (!blog) {
      return res.status(404).json({ success: false, message: "Blog not found" });
    }

    return res.status(200).json({
      success: true,
      message: "Blog deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// TOGGLE BLOG STATUS (true <-> false)
export const toggleBlogStatus = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "Invalid blog ID" });
    }

    const blog = await Blog.findOne({ _id: id, isDeleted: false });
    if (!blog) {
      return res.status(404).json({ success: false, message: "Blog not found" });
    }

    blog.isActive = !blog.isActive;
    await blog.save();

    return res.status(200).json({
      success: true,
      message: `Blog ${blog.isActive ? "activated" : "deactivated"} successfully`,
      data: blog,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
