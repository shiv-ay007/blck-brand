import express from "express";
import { bannerUpload } from "../middlewares/uplaod.middleware.js";
import {
  createBanner,
  getAllBanners,
  getBannerById,
  updateBanner,
  deleteBanner,
  toggleBannerStatus,
} from "../controllers/banner.controller.js";

const router = express.Router();

const uploadSingleBanner = (req, res, next) => {
  bannerUpload.single("file")(req, res, (err) => {
    if (err) {
      return res.status(400).json({
        success: false,
        message: err.message || "Invalid banner file",
      });
    }
    next();
  });
};

router.post("/", uploadSingleBanner, createBanner);
router.get("/", getAllBanners);
router.get("/:id", getBannerById);
router.put("/:id", uploadSingleBanner, updateBanner);
router.delete("/:id", deleteBanner);
router.patch("/:id/toggle-status", toggleBannerStatus);

export default router;
