import express from "express";
import {
  createComboPair,
  getAllComboPairs,
  getComboPairById,
  updateComboPair,
  deleteComboPair,
  toggleComboPairStatus,
} from "../controllers/comboPair.controller.js";

const router = express.Router();

router.post("/", createComboPair);
router.get("/", getAllComboPairs);
router.get("/:id", getComboPairById);
router.put("/:id", updateComboPair);
router.delete("/:id", deleteComboPair);
router.patch("/:id/toggle-status", toggleComboPairStatus);

export default router;
