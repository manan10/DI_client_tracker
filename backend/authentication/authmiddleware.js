const jwt = require("jsonwebtoken");
const User = require("./User");

const protect = async (req, res, next) => {
  let token;
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    try {
      token = req.headers.authorization.split(" ")[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      req.user = await User.findById(decoded.id).select("-password");
      if (!req.user) {
        return res.status(401).json({ error: "Not authorized, user not found" });
      }

      return next();
    } catch (error) {
      console.error("Auth Error:", error);
      return res.status(401).json({ error: "Not authorized, token failed" });
    }
  }

  return res.status(401).json({ error: "Not authorized, no token" });
};

/**
 * Ensures the authenticated user has access to the given app ID (or is an admin).
 */
const requireAppAccess = (appId) => (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ success: false, message: "Not authorized" });
  }
  const allowed = Array.isArray(req.user.allowedApps) ? req.user.allowedApps : [];
  if (!req.user.isAdmin && !allowed.includes(appId)) {
    return res.status(403).json({
      success: false,
      message: `Access denied: ${appId} is not enabled for your account`
    });
  }
  return next();
};

module.exports = { protect, requireAppAccess };
