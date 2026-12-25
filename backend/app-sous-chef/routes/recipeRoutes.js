const express = require('express');
const router = express.Router();
const recipeController = require('../controllers/recipeController');
const sousChefAuthController = require('../controllers/sousChefAuthController');
const {
  protectSousChef,
  protectSousChefOnly,
} = require('../middleware/sousChefAuthMiddleware');
const { createRateLimiter } = require('../../config/rateLimit');

const aiParseLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  max: 15,
  message: 'Too many AI recipe parse requests. Please wait a minute and try again.'
});

const authLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 30,
  message: 'Too many authentication attempts. Please wait a few minutes and try again.'
});

// --- Standalone Sous Chef Auth (Public + Sous Chef-scoped) ---
router.post('/auth/signup', authLimiter, sousChefAuthController.signup);
router.post('/auth/login', authLimiter, sousChefAuthController.login);
router.post('/auth/import-account', authLimiter, sousChefAuthController.importAccount);
router.post('/auth/forgot-username', authLimiter, sousChefAuthController.forgotUsername);
router.post('/auth/forgot-password', authLimiter, sousChefAuthController.forgotPassword);
router.post('/auth/reset-password', authLimiter, sousChefAuthController.resetPassword);
router.post('/auth/webauthn/login-options', authLimiter, sousChefAuthController.generateAuthOptions);
router.post('/auth/webauthn/login-verify', authLimiter, sousChefAuthController.verifyAuth);

router.get('/auth/me', protectSousChefOnly, sousChefAuthController.me);
router.post('/auth/webauthn/register-options', protectSousChefOnly, sousChefAuthController.generateRegistrationOptions);
router.post('/auth/webauthn/register-verify', protectSousChefOnly, sousChefAuthController.verifyRegistration);

// Accepts both Sous Chef standalone users and internal users with SOUS_CHEF access
router.use(protectSousChef);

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