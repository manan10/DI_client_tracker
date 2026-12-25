const jwt = require("jsonwebtoken");
const { createStandaloneAuthController } = require("../../authentication/standaloneAuthFactory");
const User = require("../../authentication/User");
const KharchaUser = require("../models/KharchaUser");
const Wallet = require("../models/Wallet");
const Spending = require("../models/Spending");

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

/**
 * Admin-verified bulk port: migrates all eligible EXPENSE_TRACKER internal
 * users into KharchaUser and remaps Wallet.user and Spending.recordedBy.
 */
const portAllUsers = async (req, res) => {
  try {
    const identifier = String(
      req.body.identifier || req.body.username || req.body.email || ""
    )
      .toLowerCase()
      .trim();
    const { password } = req.body;

    if (!identifier || !password) {
      return res.status(400).json({
        error: "Admin username/email and password are required.",
      });
    }

    const adminUser = await User.findOne({
      $or: [{ email: identifier }, { username: identifier }],
    });

    if (!adminUser) {
      return res.status(401).json({ error: "Invalid admin credentials." });
    }

    const isMatch = await adminUser.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ error: "Invalid admin credentials." });
    }

    if (!adminUser.isAdmin) {
      return res.status(403).json({
        error: "Only an administrator can port all household accounts.",
      });
    }

    const sourceUsers = await User.find({
      $or: [{ isAdmin: true }, { allowedApps: "EXPENSE_TRACKER" }],
    }).lean();

    let portedUsers = 0;
    let existingUsers = 0;
    let walletsRemapped = 0;
    let spendingsRemapped = 0;
    let adminKharchaUser = null;

    for (const src of sourceUsers) {
      const email = String(src.email || "").toLowerCase().trim();
      const username = String(src.username || "").toLowerCase().trim();
      if (!email || !username) continue;

      let targetUser = await KharchaUser.findOne({
        $or: [{ email }, { username }],
      });

      if (!targetUser) {
        const inserted = await KharchaUser.collection.insertOne({
          name: src.name || username,
          username,
          email,
          password: src.password,
          preferences: {
            theme: "light",
            notifications: src.preferences?.notifications ?? true,
          },
          credentials: Array.isArray(src.credentials) ? src.credentials : [],
          currentChallenge: null,
          resetPasswordToken: null,
          resetPasswordExpires: null,
          createdAt: src.createdAt || new Date(),
          updatedAt: new Date(),
        });
        targetUser = await KharchaUser.findById(inserted.insertedId);
        portedUsers += 1;
      } else {
        existingUsers += 1;
      }

      if (src._id.toString() === adminUser._id.toString()) {
        adminKharchaUser = targetUser;
      }

      if (targetUser && src._id.toString() !== targetUser._id.toString()) {
        const [walletRes, spendingRes] = await Promise.all([
          Wallet.updateMany({ user: src._id }, { $set: { user: targetUser._id } }),
          Spending.updateMany(
            { recordedBy: src._id },
            { $set: { recordedBy: targetUser._id } }
          ),
        ]);
        walletsRemapped += walletRes.modifiedCount || 0;
        spendingsRemapped += spendingRes.modifiedCount || 0;
      }
    }

    const token = adminKharchaUser
      ? jwt.sign(
          { id: adminKharchaUser._id, scope: "kharcha" },
          process.env.JWT_SECRET,
          { expiresIn: "30d" }
        )
      : null;

    return res.status(200).json({
      token,
      user: adminKharchaUser
        ? {
            _id: adminKharchaUser._id,
            name: adminKharchaUser.name,
            username: adminKharchaUser.username,
            email: adminKharchaUser.email,
            preferences: adminKharchaUser.preferences,
            scope: "kharcha",
            allowedApps: ["EXPENSE_TRACKER"],
            hasPasskeys:
              Array.isArray(adminKharchaUser.credentials) &&
              adminKharchaUser.credentials.length > 0,
          }
        : null,
      summary: {
        portedUsers,
        existingUsers,
        walletsRemapped,
        spendingsRemapped,
      },
    });
  } catch (error) {
    console.error("Kharcha Paani Port All Error:", error);
    return res.status(500).json({ error: "Failed to port household accounts." });
  }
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
  portAllUsers,
  listUsers,
};
