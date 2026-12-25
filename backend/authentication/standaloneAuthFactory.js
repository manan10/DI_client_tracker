const crypto = require("crypto");
const axios = require("axios");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const {
  generateRegistrationOptions,
  verifyRegistrationResponse,
  generateAuthenticationOptions,
  verifyAuthenticationResponse,
} = require("@simplewebauthn/server");
const User = require("./User");
const { getAllowedOrigins, getRequestRpId } = require("../config/origins");

const credentialSchema = new mongoose.Schema({
  credentialID: { type: String, required: true },
  credentialPublicKey: { type: Buffer, required: true },
  counter: { type: Number, required: true },
  transports: { type: [String], default: [] },
});

/**
 * Creates a decoupled Mongoose user model for a standalone mini-app.
 */
const createStandaloneUserModel = (modelName, collectionName) => {
  if (mongoose.models[modelName]) {
    return mongoose.models[modelName];
  }

  const schema = new mongoose.Schema(
    {
      name: {
        type: String,
        required: [true, "Name is required"],
        trim: true,
        maxlength: [80, "Name cannot exceed 80 characters"],
      },
      username: {
        type: String,
        required: [true, "Username is required"],
        unique: true,
        lowercase: true,
        trim: true,
        minlength: [3, "Username must be at least 3 characters"],
        maxlength: [32, "Username cannot exceed 32 characters"],
        match: [
          /^[a-z0-9._-]+$/,
          "Username may only contain letters, numbers, dots, underscores, and hyphens",
        ],
      },
      email: {
        type: String,
        required: [true, "Email is required"],
        unique: true,
        lowercase: true,
        trim: true,
        match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Please enter a valid email address"],
      },
      password: {
        type: String,
        required: [true, "Password is required"],
        minlength: [6, "Password must be at least 6 characters"],
      },
      preferences: {
        theme: { type: String, enum: ["light", "dark"], default: "light" },
        notifications: { type: Boolean, default: true },
      },
      credentials: { type: [credentialSchema], default: [] },
      currentChallenge: { type: String, default: null },
      resetPasswordToken: { type: String, default: null },
      resetPasswordExpires: { type: Date, default: null },
    },
    {
      timestamps: true,
      collection: collectionName,
    }
  );

  schema.pre("save", async function () {
    if (!this.isModified("password")) return;
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
  });

  schema.methods.comparePassword = async function (candidatePassword) {
    return bcrypt.compare(candidatePassword, this.password);
  };

  return mongoose.model(modelName, schema);
};

const extractBearerToken = (req) => {
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer ")
  ) {
    return req.headers.authorization.split(" ")[1];
  }
  return null;
};

/**
 * Creates dual-auth and standalone-only middleware for a decoupled mini-app.
 */
const createStandaloneAuthMiddleware = ({
  UserModel,
  scope,
  appAccessKey,
  appLabel,
}) => {
  const protectDual = async (req, res, next) => {
    const token = extractBearerToken(req);
    if (!token) {
      return res.status(401).json({ error: "Not authorized, no token" });
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      if (decoded.scope === scope) {
        const appUser = await UserModel.findById(decoded.id).select("-password");
        if (!appUser) {
          return res.status(401).json({ error: "Not authorized, user not found" });
        }
        req.user = appUser;
        req.authScope = scope;
        return next();
      }

      const internalUser = await User.findById(decoded.id).select("-password");
      if (!internalUser) {
        return res.status(401).json({ error: "Not authorized, user not found" });
      }

      const allowed = Array.isArray(internalUser.allowedApps)
        ? internalUser.allowedApps
        : [];
      if (!internalUser.isAdmin && !allowed.includes(appAccessKey)) {
        return res.status(403).json({
          success: false,
          message: `Access denied: ${appAccessKey} is not enabled for your account`,
        });
      }

      req.user = internalUser;
      req.authScope = "internal";
      return next();
    } catch (error) {
      console.error(`${appLabel} Auth Error:`, error);
      return res.status(401).json({ error: "Not authorized, token failed" });
    }
  };

  const protectOnly = async (req, res, next) => {
    const token = extractBearerToken(req);
    if (!token) {
      return res.status(401).json({ error: "Not authorized, no token" });
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      if (decoded.scope !== scope) {
        return res.status(403).json({
          error: `This endpoint is only available for ${appLabel} accounts`,
        });
      }

      const appUser = await UserModel.findById(decoded.id).select("-password");
      if (!appUser) {
        return res.status(401).json({ error: "Not authorized, user not found" });
      }

      req.user = appUser;
      req.authScope = scope;
      return next();
    } catch (error) {
      console.error(`${appLabel} Auth Error:`, error);
      return res.status(401).json({ error: "Not authorized, token failed" });
    }
  };

  return { protectDual, protectOnly };
};

/**
 * Creates signup, login, WebAuthn passkey, and account recovery handlers
 * for a decoupled mini-app user model.
 */
const createStandaloneAuthController = ({
  UserModel,
  scope,
  allowedApps,
  appName,
  appAccessKey,
  emailFromEnvKey,
  defaultOrigin,
  remapUserData,
}) => {
  const generateTokenAndPayload = (user) => {
    const token = jwt.sign(
      { id: user._id, scope },
      process.env.JWT_SECRET,
      { expiresIn: "30d" }
    );

    return {
      token,
      user: {
        _id: user._id,
        name: user.name,
        username: user.username,
        email: user.email,
        preferences: user.preferences,
        scope,
        allowedApps,
        hasPasskeys:
          Array.isArray(user.credentials) && user.credentials.length > 0,
      },
    };
  };

  const findUserByIdentifier = async (identifier) => {
    const normalized = String(identifier || "").toLowerCase().trim();
    if (!normalized) return null;
    return UserModel.findOne({
      $or: [{ email: normalized }, { username: normalized }],
    });
  };

  const sendAppEmail = async ({ to, subject, html }) => {
    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) return false;

    const from =
      (emailFromEnvKey && process.env[emailFromEnvKey]) ||
      process.env.EMAIL_FROM ||
      `${appName} <onboarding@resend.dev>`;

    await axios.post(
      "https://api.resend.com/emails",
      { from, to, subject, html },
      {
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        timeout: 8000,
      }
    );
    return true;
  };

  const signup = async (req, res) => {
    try {
      const { name, username, email, password, confirmPassword } = req.body;

      if (!name || !username || !email || !password) {
        return res.status(400).json({
          error: "Name, username, email, and password are required.",
        });
      }

      if (confirmPassword !== undefined && password !== confirmPassword) {
        return res.status(400).json({ error: "Passwords do not match." });
      }

      if (String(password).length < 6) {
        return res
          .status(400)
          .json({ error: "Password must be at least 6 characters." });
      }

      const normalizedUsername = String(username).toLowerCase().trim();
      const normalizedEmail = String(email).toLowerCase().trim();

      const existing = await UserModel.findOne({
        $or: [{ email: normalizedEmail }, { username: normalizedUsername }],
      });

      if (existing) {
        const field = existing.email === normalizedEmail ? "email" : "username";
        return res.status(409).json({
          error: `An account with that ${field} already exists.`,
        });
      }

      const user = await UserModel.create({
        name: String(name).trim(),
        username: normalizedUsername,
        email: normalizedEmail,
        password,
      });

      return res.status(201).json(generateTokenAndPayload(user));
    } catch (error) {
      if (error.name === "ValidationError") {
        const firstMsg = Object.values(error.errors)[0]?.message || "Invalid input";
        return res.status(400).json({ error: firstMsg });
      }
      if (error.code === 11000) {
        return res
          .status(409)
          .json({ error: "Username or email is already taken." });
      }
      console.error(`${appName} Signup Error:`, error);
      return res.status(500).json({ error: "Failed to create account." });
    }
  };

  const login = async (req, res) => {
    try {
      const identifier =
        req.body.identifier || req.body.username || req.body.email;
      const { password } = req.body;

      if (!identifier || !password) {
        return res
          .status(400)
          .json({ error: "Email or username and password are required." });
      }

      const user = await findUserByIdentifier(identifier);
      if (!user) {
        return res.status(401).json({ error: "Invalid credentials." });
      }

      const isMatch = await user.comparePassword(password);
      if (!isMatch) {
        return res.status(401).json({ error: "Invalid credentials." });
      }

      return res.status(200).json(generateTokenAndPayload(user));
    } catch (error) {
      console.error(`${appName} Login Error:`, error);
      return res.status(500).json({ error: "Failed to sign in." });
    }
  };

  const me = async (req, res) => {
    return res.status(200).json({
      user: {
        _id: req.user._id,
        name: req.user.name,
        username: req.user.username,
        email: req.user.email,
        preferences: req.user.preferences,
        scope,
        allowedApps,
        hasPasskeys:
          Array.isArray(req.user.credentials) && req.user.credentials.length > 0,
      },
    });
  };

  const generateRegistrationOptionsHandler = async (req, res) => {
    try {
      const user = await UserModel.findById(req.user._id);
      if (!user) {
        return res.status(404).json({ error: "User not found." });
      }

      const options = await generateRegistrationOptions({
        rpName: appName,
        rpID: getRequestRpId(req),
        userID: Buffer.from(user._id.toString()),
        userName: user.username,
        excludeCredentials: user.credentials.map((cred) => ({
          id: cred.credentialID,
          type: "public-key",
          transports: cred.transports,
        })),
        authenticatorSelection: {
          residentKey: "required",
          userVerification: "preferred",
        },
      });

      user.currentChallenge = options.challenge;
      await user.save();

      return res.status(200).json(options);
    } catch (error) {
      console.error(`${appName} WebAuthn Reg Options Error:`, error);
      return res
        .status(500)
        .json({ error: "Failed to generate passkey registration options." });
    }
  };

  const verifyRegistrationHandler = async (req, res) => {
    try {
      const user = await UserModel.findById(req.user._id);
      if (!user) {
        return res.status(404).json({ error: "User not found." });
      }

      const verification = await verifyRegistrationResponse({
        response: req.body,
        expectedChallenge: user.currentChallenge,
        expectedOrigin: getAllowedOrigins(),
        expectedRPID: getRequestRpId(req),
      });

      if (!verification.verified) {
        return res.status(400).json({ error: "Passkey verification failed." });
      }

      const { credential } = verification.registrationInfo;
      user.credentials.push({
        credentialID: credential.id,
        credentialPublicKey: Buffer.from(credential.publicKey),
        counter: credential.counter,
        transports: credential.transports || [],
      });
      user.currentChallenge = null;
      await user.save();

      return res.status(200).json({
        verified: true,
        message: "Passkey registered successfully.",
      });
    } catch (error) {
      return res.status(400).json({ error: error.message });
    }
  };

  const generateAuthOptionsHandler = async (req, res) => {
    try {
      const identifier =
        req.body.identifier || req.body.username || req.body.email;
      if (!identifier) {
        return res.status(400).json({
          error: "Enter your email or username first to use a passkey.",
        });
      }

      const user = await findUserByIdentifier(identifier);
      if (!user) {
        return res.status(404).json({ error: "Account not found." });
      }

      if (!user.credentials || user.credentials.length === 0) {
        return res.status(400).json({
          error: "No passkeys are registered for this account yet.",
        });
      }

      const options = await generateAuthenticationOptions({
        rpID: getRequestRpId(req),
        allowCredentials: user.credentials.map((cred) => ({
          id: cred.credentialID,
          type: "public-key",
          transports: cred.transports,
        })),
        userVerification: "preferred",
      });

      user.currentChallenge = options.challenge;
      await user.save();

      return res.status(200).json(options);
    } catch (error) {
      console.error(`${appName} WebAuthn Auth Options Error:`, error);
      return res
        .status(500)
        .json({ error: "Failed to generate passkey sign-in options." });
    }
  };

  const verifyAuthHandler = async (req, res) => {
    try {
      const identifier =
        req.body.identifier || req.body.username || req.body.email;
      const { response } = req.body;

      if (!identifier || !response) {
        return res
          .status(400)
          .json({ error: "Identifier and passkey response are required." });
      }

      const user = await findUserByIdentifier(identifier);
      if (!user) {
        return res.status(404).json({ error: "Account not found." });
      }

      const authenticator = user.credentials.find(
        (c) => c.credentialID === response.id
      );
      if (!authenticator) {
        return res
          .status(400)
          .json({ error: "Passkey is not registered with this account." });
      }

      const verification = await verifyAuthenticationResponse({
        response,
        expectedChallenge: user.currentChallenge,
        expectedOrigin: getAllowedOrigins(),
        expectedRPID: getRequestRpId(req),
        credential: {
          id: authenticator.credentialID,
          publicKey: new Uint8Array(authenticator.credentialPublicKey),
          counter: authenticator.counter,
          transports: authenticator.transports,
        },
      });

      if (!verification.verified) {
        return res
          .status(401)
          .json({ error: "Passkey authentication failed." });
      }

      authenticator.counter = verification.authenticationInfo.newCounter;
      user.currentChallenge = null;
      await user.save();

      return res.status(200).json(generateTokenAndPayload(user));
    } catch (error) {
      return res.status(400).json({ error: error.message });
    }
  };

  const forgotUsername = async (req, res) => {
    try {
      const email = String(req.body.email || "").toLowerCase().trim();
      if (!email) {
        return res.status(400).json({ error: "Email address is required." });
      }

      const user = await UserModel.findOne({ email });
      if (user) {
        const sent = await sendAppEmail({
          to: user.email,
          subject: `Your ${appName} Username`,
          html: `<p>Hi ${user.name},</p><p>Your ${appName} username is: <strong>${user.username}</strong></p>`,
        });
        if (!sent) {
          console.info(
            `[${appName} Recovery] Username reminder requested for ${user.email} (RESEND_API_KEY not configured)`
          );
        }
      }

      return res.status(200).json({
        message:
          "If an account exists for that email, your username has been sent.",
      });
    } catch (error) {
      console.error(`${appName} Forgot Username Error:`, error);
      return res
        .status(500)
        .json({ error: "Failed to process username recovery." });
    }
  };

  const forgotPassword = async (req, res) => {
    try {
      const identifier = String(
        req.body.identifier || req.body.email || req.body.username || ""
      )
        .toLowerCase()
        .trim();

      if (!identifier) {
        return res
          .status(400)
          .json({ error: "Email or username is required." });
      }

      const user = await findUserByIdentifier(identifier);
      if (user) {
        const rawToken = crypto.randomBytes(24).toString("hex");
        const hashedToken = crypto
          .createHash("sha256")
          .update(rawToken)
          .digest("hex");

        user.resetPasswordToken = hashedToken;
        user.resetPasswordExpires = new Date(Date.now() + 15 * 60 * 1000);
        await user.save();

        const origin =
          req.headers.origin || getAllowedOrigins()[0] || defaultOrigin;
        const resetUrl = `${origin.replace(/\/+$/, "")}/login?resetToken=${rawToken}`;

        const sent = await sendAppEmail({
          to: user.email,
          subject: `Reset your ${appName} password`,
          html: `<p>Hi ${user.name},</p><p>Use the link below to reset your ${appName} password (valid for 15 minutes):</p><p><a href="${resetUrl}">${resetUrl}</a></p><p>Or paste this reset code in the app: <code>${rawToken}</code></p>`,
        });

        if (!sent) {
          console.info(
            `[${appName} Recovery] Password reset requested for ${user.email} (RESEND_API_KEY not configured)`
          );
        }
      }

      return res.status(200).json({
        message:
          "If an account matches that email or username, reset instructions have been sent.",
      });
    } catch (error) {
      console.error(`${appName} Forgot Password Error:`, error);
      return res
        .status(500)
        .json({ error: "Failed to start password reset." });
    }
  };

  const resetPassword = async (req, res) => {
    try {
      const { token, password, confirmPassword } = req.body;

      if (!token || !password) {
        return res
          .status(400)
          .json({ error: "Reset token and new password are required." });
      }

      if (String(password).length < 6) {
        return res
          .status(400)
          .json({ error: "Password must be at least 6 characters." });
      }

      if (confirmPassword !== undefined && password !== confirmPassword) {
        return res.status(400).json({ error: "Passwords do not match." });
      }

      const hashedToken = crypto
        .createHash("sha256")
        .update(String(token).trim())
        .digest("hex");

      const user = await UserModel.findOne({
        resetPasswordToken: hashedToken,
        resetPasswordExpires: { $gt: new Date() },
      });

      if (!user) {
        return res
          .status(400)
          .json({ error: "Reset token is invalid or has expired." });
      }

      user.password = password;
      user.resetPasswordToken = null;
      user.resetPasswordExpires = null;
      await user.save();

      return res.status(200).json(generateTokenAndPayload(user));
    } catch (error) {
      console.error(`${appName} Reset Password Error:`, error);
      return res.status(500).json({ error: "Failed to reset password." });
    }
  };

  const importAccount = async (req, res) => {
    try {
      const identifier = String(
        req.body.identifier || req.body.username || req.body.email || ""
      )
        .toLowerCase()
        .trim();
      const { password } = req.body;

      if (!identifier || !password) {
        return res.status(400).json({
          error: "Existing username/email and password are required.",
        });
      }

      const internalUser = await User.findOne({
        $or: [{ email: identifier }, { username: identifier }],
      });

      if (!internalUser) {
        return res.status(401).json({ error: "Invalid credentials." });
      }

      const isMatch = await internalUser.comparePassword(password);
      if (!isMatch) {
        return res.status(401).json({ error: "Invalid credentials." });
      }

      const allowed = Array.isArray(internalUser.allowedApps)
        ? internalUser.allowedApps
        : [];
      const requiredKey = appAccessKey || allowedApps?.[0];
      if (!internalUser.isAdmin && requiredKey && !allowed.includes(requiredKey)) {
        return res.status(403).json({
          error: `Your Dalal Investments account does not have ${appName} access.`,
        });
      }

      const normalizedEmail = String(internalUser.email || "")
        .toLowerCase()
        .trim();
      const normalizedUsername = String(internalUser.username || "")
        .toLowerCase()
        .trim();

      let standaloneUser = await UserModel.findOne({
        $or: [{ email: normalizedEmail }, { username: normalizedUsername }],
      });

      if (!standaloneUser) {
        const inserted = await UserModel.collection.insertOne({
          name: internalUser.name || normalizedUsername,
          username: normalizedUsername,
          email: normalizedEmail,
          password: internalUser.password,
          preferences: {
            theme: "light",
            notifications: internalUser.preferences?.notifications ?? true,
          },
          credentials: Array.isArray(internalUser.credentials)
            ? internalUser.credentials
            : [],
          currentChallenge: null,
          resetPasswordToken: null,
          resetPasswordExpires: null,
          createdAt: internalUser.createdAt || new Date(),
          updatedAt: new Date(),
        });
        standaloneUser = await UserModel.findById(inserted.insertedId);
      }

      let migrated = {};
      if (
        typeof remapUserData === "function" &&
        internalUser._id.toString() !== standaloneUser._id.toString()
      ) {
        migrated = (await remapUserData(internalUser._id, standaloneUser._id)) || {};
      }

      return res.status(200).json({
        ...generateTokenAndPayload(standaloneUser),
        migrated,
      });
    } catch (error) {
      console.error(`${appName} Import Account Error:`, error);
      return res.status(500).json({ error: "Failed to import account." });
    }
  };

  return {
    signup,
    login,
    importAccount,
    me,
    generateRegistrationOptions: generateRegistrationOptionsHandler,
    verifyRegistration: verifyRegistrationHandler,
    generateAuthOptions: generateAuthOptionsHandler,
    verifyAuth: verifyAuthHandler,
    forgotUsername,
    forgotPassword,
    resetPassword,
  };
};

module.exports = {
  createStandaloneUserModel,
  createStandaloneAuthMiddleware,
  createStandaloneAuthController,
};
