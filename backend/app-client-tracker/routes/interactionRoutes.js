const express = require("express");
const router = express.Router();
const interactionController = require("../controllers/interactionController");
const { protect, requireAppAccess } = require("../../authentication/authmiddleware");

router.use(protect);
router.use(requireAppAccess("CLIENT_TRACKER"));

router.post("/", interactionController.createInteraction);
router.put("/:id", interactionController.updateInteraction);
router.delete("/:id", interactionController.deleteInteraction);

// --- ANALYTICS & DASHBOARD ---

router.get("/recent", interactionController.getRecentInteractions);
router.get("/pending", interactionController.getPendingFollowUps);
router.patch(
  "/:id/status",
  interactionController.updateFollowUpStatus,
);

module.exports = router;
