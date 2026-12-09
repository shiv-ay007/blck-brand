import mongoose from "mongoose";
import Banner from "../models/banner.model.js";
import { uploadFile } from "../services/storage.service.js";

const parseBool = (val, fallback = true) => {
  if (val === undefined || val === null || val === "") return fallback;
  if (typeof val === "boolean") return val;
  return String(val).toLowerCase() === "true";
};

const parseOrder = (val) => {
  if (val === undefined || val === null || val === "") return null;
  const num = Number(val);
  if (!Number.isFinite(num)) return NaN;
  return num;
};

// CREATE BANNER
export const createBanner = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Banner image or video file is required",
      });
    }

    const parsedOrder = parseOrder(req.body.order);
    if (parsedOrder === null || Number.isNaN(parsedOrder)) {
      return res.status(400).json({
        success: false,
        message: "Valid order number is required",
      });
    }

    const uploaded = await uploadFile(req.file);

    const banner = await Banner.create({
      media: {
        url: uploaded.url,
        publicId: uploaded.publicId,
        storage: uploaded.storage,
        resourceType: uploaded.resourceType === "video" ? "video" : "image",
      },
      bannerCoin: parseBool(req.body.bannerCoin, true),
      order: parsedOrder,
      isActive: parseBool(req.body.isActive, true),
    });

    return res.status(201).json({
      success: true,
      message: "Banner created successfully",
      data: banner,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// GET ALL BANNERS (sorted by order asc, then createdAt desc)
export const getAllBanners = async (req, res) => {
  try {
    const filter = { isDeleted: false };

    if (req.query.isActive === "true" || req.query.isActive === "false") {
      filter.isActive = req.query.isActive === "true";
    }

    if (req.query.bannerCoin === "true" || req.query.bannerCoin === "false") {
      filter.bannerCoin = req.query.bannerCoin === "true";
    }

    if (req.query.resourceType === "image" || req.query.resourceType === "video") {
      filter["media.resourceType"] = req.query.resourceType;
    }

    const sortQuery = { order: 1, createdAt: -1 };

    if (req.query.all === "true") {
      const banners = await Banner.find(filter).sort(sortQuery);
      return res.status(200).json({
        success: true,
        count: banners.length,
        total: banners.length,
        page: 1,
        limit: banners.length,
        totalPages: 1,
        data: banners,
      });
    }

    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 10));
    const skip = (page - 1) * limit;

    const [banners, total] = await Promise.all([
      Banner.find(filter).sort(sortQuery).skip(skip).limit(limit),
      Banner.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      count: banners.length,
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
      data: banners,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// GET BANNER BY ID
export const getBannerById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "Invalid banner ID" });
    }

    const banner = await Banner.findOne({ _id: id, isDeleted: false });
    if (!banner) {
      return res.status(404).json({ success: false, message: "Banner not found" });
    }

    return res.status(200).json({ success: true, data: banner });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// UPDATE BANNER
export const updateBanner = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "Invalid banner ID" });
    }

    const banner = await Banner.findOne({ _id: id, isDeleted: false });
    if (!banner) {
      return res.status(404).json({ success: false, message: "Banner not found" });
    }

    if (req.body.order !== undefined) {
      const parsedOrder = parseOrder(req.body.order);
      if (parsedOrder === null || Number.isNaN(parsedOrder)) {
        return res.status(400).json({
          success: false,
          message: "Valid order number is required",
        });
      }
      banner.order = parsedOrder;
    }

    if (req.body.bannerCoin !== undefined) {
      banner.bannerCoin = parseBool(req.body.bannerCoin, banner.bannerCoin);
    }

    if (req.body.isActive !== undefined) {
      banner.isActive = parseBool(req.body.isActive, banner.isActive);
    }

    if (req.file) {
      const uploaded = await uploadFile(req.file);
      banner.media = {
        url: uploaded.url,
        publicId: uploaded.publicId,
        storage: uploaded.storage,
        resourceType: uploaded.resourceType === "video" ? "video" : "image",
      };
    }

    await banner.save();

    return res.status(200).json({
      success: true,
      message: "Banner updated successfully",
      data: banner,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// SOFT DELETE BANNER
export const deleteBanner = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "Invalid banner ID" });
    }

    const banner = await Banner.findOneAndUpdate(
      { _id: id, isDeleted: false },
      { $set: { isDeleted: true } },
      { returnDocument: "after" }
    );

    if (!banner) {
      return res.status(404).json({ success: false, message: "Banner not found" });
    }

    return res.status(200).json({
      success: true,
      message: "Banner deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// TOGGLE BANNER STATUS (true <-> false)
export const toggleBannerStatus = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "Invalid banner ID" });
    }

    const banner = await Banner.findOne({ _id: id, isDeleted: false });
    if (!banner) {
      return res.status(404).json({ success: false, message: "Banner not found" });
    }

    banner.isActive = !banner.isActive;
    await banner.save();

    return res.status(200).json({
      success: true,
      message: `Banner ${banner.isActive ? "activated" : "deactivated"} successfully`,
      data: banner,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
