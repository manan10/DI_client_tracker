const isValidHttpUrl = (value) => {
  if (!value) return true;
  try {
    const parsed = new URL(String(value).trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
};

const escapeRegex = (str) => String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const parseFiniteNumber = (val, { min = -Infinity, max = Infinity } = {}) => {
  if (val === undefined || val === null || val === '') return { ok: true, value: null };
  const num = Number(val);
  if (!Number.isFinite(num) || num < min || num > max) {
    return { ok: false, value: null };
  }
  return { ok: true, value: num };
};

const handleControllerError = (res, context, error) => {
  console.error(`${context}:`, error);
  if (error?.name === 'ValidationError' || error?.name === 'CastError') {
    return res.status(400).json({ success: false, message: error.message });
  }
  if (error?.code === 11000) {
    return res.status(409).json({ success: false, message: 'Duplicate record already exists' });
  }
  return res.status(500).json({ success: false, message: 'Internal server error' });
};

module.exports = {
  isValidHttpUrl,
  escapeRegex,
  parseFiniteNumber,
  handleControllerError
};
