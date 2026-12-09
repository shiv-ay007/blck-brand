import express from "express";
import {
  createBundleCombo,
  getAllBundleCombos,
  getBundleComboById,
  updateBundleCombo,
  deleteBundleCombo,
  toggleBundleComboStatus,
} from "../controllers/bundleCombo.controller.js";

const router = express.Router();

router.post("/", createBundleCombo);
router.get("/", getAllBundleCombos);
router.get("/:id", getBundleComboById);
router.put("/:id", updateBundleCombo);
router.delete("/:id", deleteBundleCombo);
router.patch("/:id/toggle-status", toggleBundleComboStatus);

export default router;
