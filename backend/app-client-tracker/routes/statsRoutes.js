const express = require("express");
const router = express.Router();
const statsController = require("../controllers/statsController");
const { protect, requireAppAccess } = require("../../authentication/authmiddleware");

router.get("/dashboard", protect, requireAppAccess("CLIENT_TRACKER"), statsController.getDashboardStats);

module.exports = router;
