const { createStandaloneAuthController } = require("../../authentication/standaloneAuthFactory");
const KharchaUser = require("../models/KharchaUser");

const baseController = createStandaloneAuthController({
  UserModel: KharchaUser,
  scope: "kharcha",
  allowedApps: ["EXPENSE_TRACKER"],
  appName: "Kharcha Paani",
  emailFromEnvKey: "KHARCHA_EMAIL_FROM",
  defaultOrigin: "https://kharchapaani.vercel.app",
});

/**
 * Invite-only signup guard: blocks open public registration until
 * family/household scoping is implemented. Allows signup only when
 * KHARCHA_INVITE_CODE is configured and matches req.body.inviteCode.
 */
const inviteOnlySignup = async (req, res) => {
  const configuredCode = process.env.KHARCHA_INVITE_CODE;
  const providedCode = req.body?.inviteCode;

  if (!configuredCode || !providedCode || providedCode !== configuredCode) {
    return res.status(403).json({
      error:
        "Kharcha Paani is currently invite-only. Please contact an administrator for access.",
    });
  }

  return baseController.signup(req, res);
};

const listUsers = async (_req, res) => {
  try {
    const users = await KharchaUser.find({}, "name username")
      .sort({ name: 1 })
      .lean();
    return res.status(200).json(users);
  } catch (error) {
    console.error("Kharcha Paani List Users Error:", error);
    return res.status(500).json({ error: "Failed to load household users." });
  }
};

module.exports = {
  ...baseController,
  signup: inviteOnlySignup,
  listUsers,
};
