const express = require("express");
const router = express.Router();
const {
  getCategoryTree,
  createCategory,
  updateCategory,
  deleteCategory,
  reorderCategories,
  reorderSubCategories,
  createSubCategory,
  mergeCategories,
} = require("../controllers/categoryController");
const { protect, requireAppAccess } = require("../../authentication/authmiddleware");

router.use(protect);
router.use(requireAppAccess("EXPENSE_TRACKER"));

router.get("/tree", getCategoryTree);

// Parent Category Routes
router.post("/", createCategory);
router.patch("/reorder", reorderCategories); // Reorder parents
router.put("/:id", updateCategory);
router.delete("/:id", deleteCategory);

// Sub-Category Routes
router.post("/:parentId/sub", createSubCategory);
router.patch("/:parentId/sub/reorder", reorderSubCategories); // Reorder within parent
router.put("/sub/:id", updateCategory); // Reuse update for sub labels
router.delete("/sub/:id", deleteCategory); // Reuse delete for subs
router.post("/merge", mergeCategories);

module.exports = router;
