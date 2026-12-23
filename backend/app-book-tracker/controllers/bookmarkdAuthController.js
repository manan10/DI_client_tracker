const jwt = require("jsonwebtoken");
const {
  generateRegistrationOptions,
  verifyRegistrationResponse,
  generateAuthenticationOptions,
  verifyAuthenticationResponse,
} = require("@simplewebauthn/server");
const BookmarkdUser = require("../models/BookmarkdUser");
const { getAllowedOrigins, getRequestRpId } = require("../../config/origins");
const { migrateBookmarkdUsers } = require("../../scripts/migrateBookmarkdUsers");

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
    const { name, username, email, password } = req.body;

    if (!name || !username || !email || !password) {
      return res.status(400).json({
        error: "Name, username, email, and password are required.",
      });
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

// @route   POST /api/books/auth/migrate-legacy-users
exports.migrateLegacyUsers = async (req, res) => {
  try {
    const summary = await migrateBookmarkdUsers();
    return res.status(200).json({
      success: true,
      summary,
    });
  } catch (error) {
    console.error("Bookmark'd Legacy Migration Error:", error);
    return res.status(500).json({ error: "Migration failed." });
  }
};
