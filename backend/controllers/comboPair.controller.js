import ComboPair from "../models/comboPair.model.js";
import { createComboController } from "./comboFactory.js";

export const {
  create: createComboPair,
  getAll: getAllComboPairs,
  getById: getComboPairById,
  update: updateComboPair,
  remove: deleteComboPair,
  toggleStatus: toggleComboPairStatus,
} = createComboController(ComboPair, {
  label: "3 Combo Pair",
  exactCount: 3,
  minCount: 3,
  enableCustomSelection: true,
});
