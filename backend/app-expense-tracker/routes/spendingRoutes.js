const express = require("express");
const router = express.Router();
const spendingController = require("../controllers/spendingController");
const kharchaAuthController = require("../controllers/kharchaAuthController");
const {
  protectKharcha,
  protectKharchaOnly,
} = require("../middleware/kharchaAuthMiddleware");
const { createRateLimiter } = require("../../config/rateLimit");

const authLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 30,
  message: "Too many authentication attempts. Please wait a few minutes and try again.",
});

// --- Standalone Kharcha Paani Auth (Invite-Only Signup + Login + Recovery + WebAuthn) ---
router.get("/auth/users", kharchaAuthController.listUsers);
router.post("/auth/signup", authLimiter, kharchaAuthController.signup);
router.post("/auth/login", authLimiter, kharchaAuthController.login);
router.post("/auth/port-all", authLimiter, kharchaAuthController.portAllUsers);
router.post("/auth/forgot-username", authLimiter, kharchaAuthController.forgotUsername);
router.post("/auth/forgot-password", authLimiter, kharchaAuthController.forgotPassword);
router.post("/auth/reset-password", authLimiter, kharchaAuthController.resetPassword);
router.post("/auth/webauthn/login-options", authLimiter, kharchaAuthController.generateAuthOptions);
router.post("/auth/webauthn/login-verify", authLimiter, kharchaAuthController.verifyAuth);

router.get("/auth/me", protectKharchaOnly, kharchaAuthController.me);
router.post("/auth/webauthn/register-options", protectKharchaOnly, kharchaAuthController.generateRegistrationOptions);
router.post("/auth/webauthn/register-verify", protectKharchaOnly, kharchaAuthController.verifyRegistration);

// Accepts both Kharcha standalone users and internal users with EXPENSE_TRACKER access
router.use(protectKharcha);

router.post("/", spendingController.addSpending);
router.get("/summary", spendingController.getFinanceSummary);
router.get("/history/:walletId", spendingController.getWalletHistory);
router.post("/process-allowance", spendingController.processMonthlyAllowance);
router.get("/history", spendingController.getSpendingHistory);
router.get("/analytics", spendingController.getDetailedAnalytics);
router.delete("/:id", spendingController.deleteSpending);
router.put("/:id", spendingController.editSpending);

module.exports = router;
