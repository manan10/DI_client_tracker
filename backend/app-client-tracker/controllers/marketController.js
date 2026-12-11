const axios = require("axios");

const DEFAULT_SYMBOLS = [
  "^BSESN",
  "^NSEI",
  "^NSEBANK",
  "^CNXIT",
  "^INDIAVIX",
  "INR=X",
  "GC=F",
];

const PRESET_META = {
  "^BSESN": { label: "SENSEX", decimals: 2 },
  "^NSEI": { label: "NIFTY 50", decimals: 2 },
  "^NSEBANK": { label: "NIFTY BANK", decimals: 2 },
  "^CNXIT": { label: "NIFTY IT", decimals: 2 },
  "^CNXAUTO": { label: "NIFTY AUTO", decimals: 2 },
  "^CNXPHARMA": { label: "NIFTY PHARMA", decimals: 2 },
  "^CNXFMCG": { label: "NIFTY FMCG", decimals: 2 },
  "^INDIAVIX": { label: "INDIA VIX", decimals: 2 },
  "INR=X": { label: "USD/INR", decimals: 2, prefix: "₹" },
  "GC=F": { label: "GOLD", decimals: 2, prefix: "$" },
  "SI=F": { label: "SILVER", decimals: 2, prefix: "$" },
  "CL=F": { label: "CRUDE OIL", decimals: 2, prefix: "$" },
  "^GSPC": { label: "S&P 500", decimals: 2 },
  "^IXIC": { label: "NASDAQ", decimals: 2 },
};

const CACHE_TTL_MS = 60 * 1000;
const symbolCache = new Map();

/**
 * Fetches a single market symbol from Yahoo Finance's public chart endpoint.
 * @param {string} symbol - Yahoo Finance ticker symbol.
 * @returns {Promise<object|null>} Normalized quote object or null on failure.
 */
async function fetchSymbolQuote(symbol) {
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(
    symbol
  )}?interval=1d&range=1d`;

  const response = await axios.get(url, {
    timeout: 5000,
    headers: {
      "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)",
      Accept: "application/json",
    },
  });

  const meta = response.data?.chart?.result?.[0]?.meta;
  if (!meta || typeof meta.regularMarketPrice !== "number") {
    return null;
  }

  const preset = PRESET_META[symbol] || {};
  const price = meta.regularMarketPrice;
  const prevClose =
    typeof meta.chartPreviousClose === "number"
      ? meta.chartPreviousClose
      : typeof meta.previousClose === "number"
      ? meta.previousClose
      : price;

  const change = price - prevClose;
  const changePercent = prevClose > 0 ? (change / prevClose) * 100 : 0;

  let prefix = preset.prefix ?? "";
  if (!preset.label && meta.currency === "INR") prefix = "₹";
  if (!preset.label && meta.currency === "USD") prefix = "$";

  return {
    symbol,
    label: preset.label || meta.shortName || symbol,
    prefix,
    decimals: preset.decimals ?? 2,
    price,
    change,
    changePercent,
    marketState: meta.marketState || "CLOSED",
  };
}

/**
 * GET /api/market/indices?symbols=^BSESN,^NSEI&force=true
 * Returns cached or fresh market index quotes for the requested watchlist.
 */
exports.getMarketIndices = async (req, res) => {
  const now = Date.now();
  const forceRefresh = req.query.force === "true";

  let requestedSymbols = DEFAULT_SYMBOLS;
  if (typeof req.query.symbols === "string" && req.query.symbols.trim()) {
    const parsed = req.query.symbols
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 15);
    if (parsed.length > 0) {
      requestedSymbols = [...new Set(parsed)];
    }
  }

  const toFetch = [];
  const cachedResults = new Map();

  for (const sym of requestedSymbols) {
    const entry = symbolCache.get(sym);
    if (!forceRefresh && entry && now - entry.updatedAt < CACHE_TTL_MS) {
      cachedResults.set(sym, entry.data);
    } else {
      toFetch.push(sym);
    }
  }

  try {
    if (toFetch.length > 0) {
      const settled = await Promise.allSettled(
        toFetch.map((sym) => fetchSymbolQuote(sym))
      );

      settled.forEach((result, i) => {
        const sym = toFetch[i];
        if (result.status === "fulfilled" && result.value) {
          symbolCache.set(sym, { data: result.value, updatedAt: now });
          cachedResults.set(sym, result.value);
        } else {
          // Fall back to stale cache for this symbol if available
          const stale = symbolCache.get(sym);
          if (stale) cachedResults.set(sym, stale.data);
        }
      });
    }

    const quotes = requestedSymbols
      .map((sym) => cachedResults.get(sym))
      .filter(Boolean);

    return res.json({
      success: quotes.length > 0,
      cached: toFetch.length === 0,
      updatedAt: now,
      data: quotes,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message || "Market index fetch failed",
      data: [],
    });
  }
};
