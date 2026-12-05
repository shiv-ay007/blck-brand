import mongoose from "mongoose";
import Gallery from "../models/gallery.model.js";
import { uploadFile } from "../services/storage.service.js";

const parseBool = (val, fallback = true) => {
  if (val === undefined || val === null || val === "") return fallback;
  if (typeof val === "boolean") return val;
  return String(val).toLowerCase() === "true";
};

// CREATE GALLERY ITEM
export const createGalleryItem = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Gallery image or video file is required",
      });
    }

    const detectedType = req.file.mimetype.startsWith("video/") ? "video" : "image";
    const requestedType = req.body.type;

    if (requestedType && requestedType !== "image" && requestedType !== "video") {
      return res.status(400).json({
        success: false,
        message: "Type must be either image or video",
      });
    }

    if (requestedType && requestedType !== detectedType) {
      return res.status(400).json({
        success: false,
        message: `Uploaded file is a ${detectedType}, please select matching type or upload a ${requestedType} file`,
      });
    }

    const uploaded = await uploadFile(req.file);

    const item = await Gallery.create({
      media: {
        url: uploaded.url,
        publicId: uploaded.publicId,
        storage: uploaded.storage,
      },
      type: requestedType || detectedType,
      isActive: parseBool(req.body.isActive, true),
    });

    return res.status(201).json({
      success: true,
      message: "Gallery item added successfully",
      data: item,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// GET ALL GALLERY ITEMS
export const getAllGalleryItems = async (req, res) => {
  try {
    const filter = { isDeleted: false };

    if (req.query.isActive === "true" || req.query.isActive === "false") {
      filter.isActive = req.query.isActive === "true";
    }

    if (req.query.type === "image" || req.query.type === "video") {
      filter.type = req.query.type;
    }

    if (req.query.all === "true") {
      const items = await Gallery.find(filter).sort({ createdAt: -1 });
      return res.status(200).json({
        success: true,
        count: items.length,
        total: items.length,
        page: 1,
        limit: items.length,
        totalPages: 1,
        data: items,
      });
    }

    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 10));
    const skip = (page - 1) * limit;

    const [items, total] = await Promise.all([
      Gallery.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
      Gallery.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      count: items.length,
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
      data: items,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// UPDATE GALLERY ITEM
export const updateGalleryItem = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "Invalid gallery ID" });
    }

    const item = await Gallery.findOne({ _id: id, isDeleted: false });
    if (!item) {
      return res.status(404).json({ success: false, message: "Gallery item not found" });
    }

    if (req.body.type !== undefined) {
      if (req.body.type !== "image" && req.body.type !== "video") {
        return res.status(400).json({
          success: false,
          message: "Type must be either image or video",
        });
      }
      item.type = req.body.type;
    }

    if (req.body.isActive !== undefined) {
      item.isActive = parseBool(req.body.isActive, item.isActive);
    }

    if (req.file) {
      const detectedType = req.file.mimetype.startsWith("video/") ? "video" : "image";
      if (req.body.type && req.body.type !== detectedType) {
        return res.status(400).json({
          success: false,
          message: `Uploaded file is a ${detectedType}, please select matching type or upload a ${req.body.type} file`,
        });
      }
      const uploaded = await uploadFile(req.file);
      item.media = {
        url: uploaded.url,
        publicId: uploaded.publicId,
        storage: uploaded.storage,
      };
      item.type = req.body.type || detectedType;
    }

    await item.save();

    return res.status(200).json({
      success: true,
      message: "Gallery item updated successfully",
      data: item,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// SOFT DELETE GALLERY ITEM
export const deleteGalleryItem = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "Invalid gallery ID" });
    }

    const item = await Gallery.findOneAndUpdate(
      { _id: id, isDeleted: false },
      { $set: { isDeleted: true } },
      { returnDocument: "after" }
    );

    if (!item) {
      return res.status(404).json({ success: false, message: "Gallery item not found" });
    }

    return res.status(200).json({
      success: true,
      message: "Gallery item deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// TOGGLE GALLERY STATUS (true <-> false)
export const toggleGalleryStatus = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "Invalid gallery ID" });
    }

    const item = await Gallery.findOne({ _id: id, isDeleted: false });
    if (!item) {
      return res.status(404).json({ success: false, message: "Gallery item not found" });
    }

    item.isActive = !item.isActive;
    await item.save();

    return res.status(200).json({
      success: true,
      message: `Gallery item ${item.isActive ? "activated" : "deactivated"} successfully`,
      data: item,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
