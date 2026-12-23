const crypto = require("crypto");
const axios = require("axios");
const jwt = require("jsonwebtoken");
const {
  generateRegistrationOptions,
  verifyRegistrationResponse,
  generateAuthenticationOptions,
  verifyAuthenticationResponse,
} = require("@simplewebauthn/server");
const BookmarkdUser = require("../models/BookmarkdUser");
const { getAllowedOrigins, getRequestRpId } = require("../../config/origins");

const generateTokenAndPayload = (user) => {
  const token = jwt.sign(
    { id: user._id, scope: "bookmarkd" },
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
      scope: "bookmarkd",
      allowedApps: ["BOOK_TRACKER"],
      hasPasskeys: Array.isArray(user.credentials) && user.credentials.length > 0,
    },
  };
};

const findUserByIdentifier = async (identifier) => {
  const normalized = String(identifier || "").toLowerCase().trim();
  if (!normalized) return null;
  return BookmarkdUser.findOne({
    $or: [{ email: normalized }, { username: normalized }],
  });
};

// @route   POST /api/books/auth/signup
exports.signup = async (req, res) => {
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

    const existing = await BookmarkdUser.findOne({
      $or: [{ email: normalizedEmail }, { username: normalizedUsername }],
    });

    if (existing) {
      const field =
        existing.email === normalizedEmail ? "email" : "username";
      return res.status(409).json({
        error: `An account with that ${field} already exists.`,
      });
    }

    const user = await BookmarkdUser.create({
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
    console.error("Bookmark'd Signup Error:", error);
    return res.status(500).json({ error: "Failed to create account." });
  }
};

// @route   POST /api/books/auth/login
exports.login = async (req, res) => {
  try {
    const identifier = req.body.identifier || req.body.username || req.body.email;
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
    console.error("Bookmark'd Login Error:", error);
    return res.status(500).json({ error: "Failed to sign in." });
  }
};

// @route   GET /api/books/auth/me
exports.me = async (req, res) => {
  return res.status(200).json({
    user: {
      _id: req.user._id,
      name: req.user.name,
      username: req.user.username,
      email: req.user.email,
      preferences: req.user.preferences,
      scope: "bookmarkd",
      allowedApps: ["BOOK_TRACKER"],
      hasPasskeys:
        Array.isArray(req.user.credentials) && req.user.credentials.length > 0,
    },
  });
};

// @route   POST /api/books/auth/webauthn/register-options
exports.generateRegistrationOptions = async (req, res) => {
  try {
    const user = await BookmarkdUser.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ error: "User not found." });
    }

    const options = await generateRegistrationOptions({
      rpName: "Bookmark'd",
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
    console.error("Bookmark'd WebAuthn Reg Options Error:", error);
    return res
      .status(500)
      .json({ error: "Failed to generate passkey registration options." });
  }
};

// @route   POST /api/books/auth/webauthn/register-verify
exports.verifyRegistration = async (req, res) => {
  try {
    const user = await BookmarkdUser.findById(req.user._id);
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

// @route   POST /api/books/auth/webauthn/login-options
exports.generateAuthOptions = async (req, res) => {
  try {
    const identifier = req.body.identifier || req.body.username || req.body.email;
    if (!identifier) {
      return res
        .status(400)
        .json({ error: "Enter your email or username first to use a passkey." });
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
    console.error("Bookmark'd WebAuthn Auth Options Error:", error);
    return res
      .status(500)
      .json({ error: "Failed to generate passkey sign-in options." });
  }
};

// @route   POST /api/books/auth/webauthn/login-verify
exports.verifyAuth = async (req, res) => {
  try {
    const identifier = req.body.identifier || req.body.username || req.body.email;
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

const sendBookmarkdEmail = async ({ to, subject, html }) => {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return false;
  }

  const from =
    process.env.BOOKMARKD_EMAIL_FROM ||
    process.env.EMAIL_FROM ||
    "Bookmark'd <onboarding@resend.dev>";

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

// @route   POST /api/books/auth/forgot-username
exports.forgotUsername = async (req, res) => {
  try {
    const email = String(req.body.email || "").toLowerCase().trim();
    if (!email) {
      return res.status(400).json({ error: "Email address is required." });
    }

    const user = await BookmarkdUser.findOne({ email });
    if (user) {
      const sent = await sendBookmarkdEmail({
        to: user.email,
        subject: "Your Bookmark'd Reader Handle",
        html: `<p>Hi ${user.name},</p><p>Your Bookmark'd username (reader handle) is: <strong>${user.username}</strong></p><p>Happy reading!</p>`,
      });
      if (!sent) {
        console.info(
          `[Bookmark'd Recovery] Username reminder requested for ${user.email} (RESEND_API_KEY not configured)`
        );
      }
    }

    return res.status(200).json({
      message:
        "If an account exists for that email, your reader handle has been sent.",
    });
  } catch (error) {
    console.error("Bookmark'd Forgot Username Error:", error);
    return res
      .status(500)
      .json({ error: "Failed to process username recovery." });
  }
};

// @route   POST /api/books/auth/forgot-password
exports.forgotPassword = async (req, res) => {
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
        req.headers.origin ||
        getAllowedOrigins()[0] ||
        "https://bookmarkdbymd.vercel.app";
      const resetUrl = `${origin.replace(/\/+$/, "")}/login?resetToken=${rawToken}`;

      const sent = await sendBookmarkdEmail({
        to: user.email,
        subject: "Reset your Bookmark'd password",
        html: `<p>Hi ${user.name},</p><p>Use the link below to reset your Bookmark'd password (valid for 15 minutes):</p><p><a href="${resetUrl}">${resetUrl}</a></p><p>Or paste this reset code in the app: <code>${rawToken}</code></p>`,
      });

      if (!sent) {
        console.info(
          `[Bookmark'd Recovery] Password reset requested for ${user.email} (RESEND_API_KEY not configured)`
        );
      }
    }

    return res.status(200).json({
      message:
        "If an account matches that email or username, reset instructions have been sent.",
    });
  } catch (error) {
    console.error("Bookmark'd Forgot Password Error:", error);
    return res
      .status(500)
      .json({ error: "Failed to start password reset." });
  }
};

// @route   POST /api/books/auth/reset-password
exports.resetPassword = async (req, res) => {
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

    const user = await BookmarkdUser.findOne({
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
    console.error("Bookmark'd Reset Password Error:", error);
    return res.status(500).json({ error: "Failed to reset password." });
  }
};
