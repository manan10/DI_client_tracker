const express = require("express");
const router = express.Router();
const {
  refineInteractionNotes,
  generateMarketingMaterial,
  generateObjectionAnswer
} = require("../controllers/aiController");
const { protect, requireAppAccess } = require("../../authentication/authmiddleware");
const { createRateLimiter } = require("../../config/rateLimit");

const aiLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  max: 20,
  message: "Too many AI requests. Please wait a minute and try again."
});

router.use(protect);
router.use(requireAppAccess("CLIENT_TRACKER"));
router.use(aiLimiter);

// POST /api/ai/refine-notes
router.post("/refine-notes", refineInteractionNotes);

// POST /api/ai/generate-marketing
router.post("/generate-marketing", generateMarketingMaterial);

// POST /api/ai/objection-answer
router.post("/objection-answer", generateObjectionAnswer);

module.exports = router;