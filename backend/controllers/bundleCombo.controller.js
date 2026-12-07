import BundleCombo from "../models/bundleCombo.model.js";
import { createComboController } from "./comboFactory.js";

export const {
  create: createBundleCombo,
  getAll: getAllBundleCombos,
  getById: getBundleComboById,
  update: updateBundleCombo,
  remove: deleteBundleCombo,
  toggleStatus: toggleBundleComboStatus,
} = createComboController(BundleCombo, {
  label: "Bundle Combo",
  exactCount: null,
  minCount: 2,
});
