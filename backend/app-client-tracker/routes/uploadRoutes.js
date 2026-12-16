const express = require("express");
const router = express.Router();
const multer = require("multer");
const uploadController = require("../controllers/uploadController");
const { protect, requireAppAccess } = require("../../authentication/authmiddleware");

router.use(protect);
router.use(requireAppAccess("CLIENT_TRACKER"));

// Using memoryStorage to buffer the files for ExcelJS
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 20 * 1024 * 1024 }
});

// Correctly maps to the exact FormData keys from the frontend
const uploadFields = upload.fields([
  { name: "aumFile", maxCount: 1 },
  { name: "familyFile", maxCount: 1 },
  { name: "nonFamFile", maxCount: 1 },
]);

router.post("/sync", uploadFields, uploadController.syncWealthElite);

// Assuming you have this method built out
if (uploadController.getSyncStatus) {
  router.get("/sync-status", uploadController.getSyncStatus);
}

module.exports = router;
