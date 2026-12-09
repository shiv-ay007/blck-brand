import express from "express";
import { bannerUpload } from "../middlewares/uplaod.middleware.js";
import {
  createGalleryItem,
  getAllGalleryItems,
  updateGalleryItem,
  deleteGalleryItem,
  toggleGalleryStatus,
} from "../controllers/gallery.controller.js";

const router = express.Router();

const uploadSingleMedia = (req, res, next) => {
  bannerUpload.single("file")(req, res, (err) => {
    if (err) {
      return res.status(400).json({
        success: false,
        message: err.message || "Invalid media file",
      });
    }
    next();
  });
};

router.post("/", uploadSingleMedia, createGalleryItem);
router.get("/", getAllGalleryItems);
router.put("/:id", uploadSingleMedia, updateGalleryItem);
router.delete("/:id", deleteGalleryItem);
router.patch("/:id/toggle-status", toggleGalleryStatus);

export default router;
