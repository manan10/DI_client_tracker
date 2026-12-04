const express = require("express");
const router = express.Router();
const {
  refineInteractionNotes,
  generateMarketingMaterial,
  generateObjectionAnswer
} = require("../controllers/aiController");
const { protect } = require("../../authentication/authmiddleware");

// POST /api/ai/refine-notes
router.post("/refine-notes", protect, refineInteractionNotes);

// POST /api/ai/generate-marketing
router.post("/generate-marketing", protect, generateMarketingMaterial);

// POST /api/ai/objection-answer
router.post("/objection-answer", protect, generateObjectionAnswer);

module.exports = router;