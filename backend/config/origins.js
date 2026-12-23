const normalizeOrigin = (value) => value.trim().replace(/\/+$/, "");

/**
 * Builds the list of allowed frontend origins from FRONTEND_URL (primary)
 * and ALLOWED_ORIGINS (optional comma-separated list of additional frontends).
 */
const getAllowedOrigins = () => {
  const raw = [
    process.env.FRONTEND_URL,
    ...(process.env.ALLOWED_ORIGINS ? process.env.ALLOWED_ORIGINS.split(",") : []),
  ]
    .filter(Boolean)
    .map(normalizeOrigin)
    .filter(Boolean);

  if (raw.length === 0) {
    return ["http://localhost:5173"];
  }

  return [...new Set(raw)];
};

const corsOriginValidator = (origin, callback) => {
  // Allow non-browser / same-origin requests without an Origin header
  if (!origin) return callback(null, true);

  const normalized = normalizeOrigin(origin);
  const allowed = getAllowedOrigins();

  if (allowed.includes(normalized)) {
    return callback(null, true);
  }

  return callback(new Error(`CORS blocked for origin: ${origin}`));
};

/**
 * Resolves the WebAuthn RP ID for the incoming request.
 * Uses the verified request origin's hostname when present so passkeys work
 * across multiple standalone frontend domains, falling back to RP_ID.
 */
const getRequestRpId = (req) => {
  const origin = req?.headers?.origin;
  if (origin) {
    const normalized = normalizeOrigin(origin);
    if (getAllowedOrigins().includes(normalized)) {
      try {
        return new URL(normalized).hostname;
      } catch {
        // Fall through to RP_ID fallback
      }
    }
  }
  return process.env.RP_ID || "di-node-nh0x.onrender.com";
};

module.exports = {
  getAllowedOrigins,
  corsOriginValidator,
  getRequestRpId,
};
