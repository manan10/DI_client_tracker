const express = require("express");
const router = express.Router();
const riskInviteController = require("../controllers/riskInviteController");
const { protect, requireAppAccess } = require("../../authentication/authmiddleware");

// Advisor-protected routes
const advisorGuard = [protect, requireAppAccess("CLIENT_TRACKER")];
router.post("/", ...advisorGuard, riskInviteController.createRiskInvite);
router.get("/", ...advisorGuard, riskInviteController.getAllRiskInvites);
router.patch("/:id/review", ...advisorGuard, riskInviteController.reviewAndSyncRiskInvite);
router.delete("/:id", ...advisorGuard, riskInviteController.deleteRiskInvite);

// Public client-facing routes (no login required)
router.get("/public/:token", riskInviteController.getPublicRiskInvite);
router.post("/public/:token/submit", riskInviteController.submitPublicRiskInvite);

module.exports = router;