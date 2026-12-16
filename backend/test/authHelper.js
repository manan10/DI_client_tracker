const jwt = require('jsonwebtoken');
const User = require('../authentication/User');

/**
 * Creates a test user in the in-memory DB and returns { user, token, authHeader }.
 */
const createAuthenticatedUser = async (overrides = {}) => {
  const unique = `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const user = await User.create({
    name: overrides.name || 'Test Reader',
    username: overrides.username || `reader_${unique}`,
    email: overrides.email || `reader_${unique}@example.com`,
    password: overrides.password || 'Password123!',
    allowedApps: overrides.allowedApps || ['BOOK_TRACKER']
  });

  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
    expiresIn: '1h'
  });

  return {
    user,
    token,
    authHeader: { Authorization: `Bearer ${token}` }
  };
};

module.exports = { createAuthenticatedUser };
