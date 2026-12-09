import express from "express";
import upload from "../middlewares/uplaod.middleware.js";
import {
  createBlog,
  getAllBlogs,
  getBlogById,
  updateBlog,
  deleteBlog,
  toggleBlogStatus,
} from "../controllers/blog.controller.js";

const router = express.Router();

const uploadCoverImage = (req, res, next) => {
  upload.single("coverImage")(req, res, (err) => {
    if (err) {
      return res.status(400).json({
        success: false,
        message: err.message || "Invalid cover image file",
      });
    }
    next();
  });
};

router.post("/", uploadCoverImage, createBlog);
router.get("/", getAllBlogs);
router.get("/:id", getBlogById);
router.put("/:id", uploadCoverImage, updateBlog);
router.delete("/:id", deleteBlog);
router.patch("/:id/toggle-status", toggleBlogStatus);

export default router;
