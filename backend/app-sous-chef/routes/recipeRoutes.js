const express = require('express');
const router = express.Router();
const recipeController = require('../controllers/recipeController');
const { protect, requireAppAccess } = require('../../authentication/authmiddleware');
const { createRateLimiter } = require('../../config/rateLimit');

const aiParseLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  max: 15,
  message: 'Too many AI recipe parse requests. Please wait a minute and try again.'
});

// Enforce auth and app-level access across all recipe endpoints
router.use(protect);
router.use(requireAppAccess('SOUS_CHEF'));

// Smart Pantry Suggester
router.post('/suggest', recipeController.suggestRecipes);
// AI Integration
router.post('/parse', aiParseLimiter, recipeController.parseRawRecipe);
// Parse Recipe URL
router.post('/parse-url', aiParseLimiter, recipeController.parseRecipeUrl);

// Standard CRUD & Portion Scaler
router.get('/', recipeController.getRecipes);
router.post('/', recipeController.createRecipe);
router.get('/:id', recipeController.getRecipeById);
router.put('/:id', recipeController.updateRecipe);
router.delete('/:id', recipeController.deleteRecipe);

module.exports = router;