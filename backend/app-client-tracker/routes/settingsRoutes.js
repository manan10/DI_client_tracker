const express = require("express");
const router = express.Router();
const { protect, requireAppAccess } = require("../../authentication/authmiddleware");
const settingsController = require("../controllers/settingsController");

router.get("/", protect, requireAppAccess("CLIENT_TRACKER"), settingsController.getGlobalSettings);
router.put("/", protect, requireAppAccess("CLIENT_TRACKER"), settingsController.updateGlobalSettings);
router.patch("/preferences", protect, settingsController.updateUserPreferences);
router.get("/market-status", protect, requireAppAccess("CLIENT_TRACKER"), settingsController.getMarketStatus);

module.exports = router;
