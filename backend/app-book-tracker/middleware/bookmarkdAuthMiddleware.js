const jwt = require("jsonwebtoken");
const User = require("../../authentication/User");
const BookmarkdUser = require("../models/BookmarkdUser");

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
 * Dual-auth middleware for Bookmark'd book/calendar/stats routes:
 * - Accepts Bookmark'd standalone user tokens (scope === 'bookmarkd')
 * - Also accepts existing internal User tokens that have BOOK_TRACKER access
 *   (or isAdmin) so existing internal users keep all their data intact.
 */
const protectBookmarkd = async (req, res, next) => {
  const token = extractBearerToken(req);
  if (!token) {
    return res.status(401).json({ error: "Not authorized, no token" });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (decoded.scope === "bookmarkd") {
      const bmUser = await BookmarkdUser.findById(decoded.id).select(
        "-password"
      );
      if (!bmUser) {
        return res.status(401).json({ error: "Not authorized, user not found" });
      }
      req.user = bmUser;
      req.authScope = "bookmarkd";
      return next();
    }

    const internalUser = await User.findById(decoded.id).select("-password");
    if (!internalUser) {
      return res.status(401).json({ error: "Not authorized, user not found" });
    }

    const allowed = Array.isArray(internalUser.allowedApps)
      ? internalUser.allowedApps
      : [];
    if (!internalUser.isAdmin && !allowed.includes("BOOK_TRACKER")) {
      return res.status(403).json({
        success: false,
        message: "Access denied: BOOK_TRACKER is not enabled for your account",
      });
    }

    req.user = internalUser;
    req.authScope = "internal";
    return next();
  } catch (error) {
    console.error("Bookmark'd Auth Error:", error);
    return res.status(401).json({ error: "Not authorized, token failed" });
  }
};

/**
 * Strict middleware for Bookmark'd-only account endpoints (profile, passkey registration).
 */
const protectBookmarkdOnly = async (req, res, next) => {
  const token = extractBearerToken(req);
  if (!token) {
    return res.status(401).json({ error: "Not authorized, no token" });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (decoded.scope !== "bookmarkd") {
      return res.status(403).json({
        error: "This endpoint is only available for Bookmark'd accounts",
      });
    }

    const bmUser = await BookmarkdUser.findById(decoded.id).select("-password");
    if (!bmUser) {
      return res.status(401).json({ error: "Not authorized, user not found" });
    }

    req.user = bmUser;
    req.authScope = "bookmarkd";
    return next();
  } catch (error) {
    console.error("Bookmark'd Auth Error:", error);
    return res.status(401).json({ error: "Not authorized, token failed" });
  }
};

module.exports = { protectBookmarkd, protectBookmarkdOnly };
