const { GoogleGenerativeAI } = require("@google/generative-ai");

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const SEBI_COMPLIANCE_RULES = `
MANDATORY SEBI & AMFI COMPLIANCE RULES (STRICTLY ENFORCED):
1. Distributor Identity: Always identify the firm as "Dalal Investments" and the distributor as "Uday Ashokbhai Dalal, AMFI-Registered Mutual Fund Distributor (ARN-6217)".
2. Prohibited Titles: NEVER use restricted SEBI Investment Adviser terms such as "Investment Adviser", "Financial Adviser", "Wealth Adviser", "Financial Planner", "Wealth Coach", or "Advisory" to describe the firm, distributor, or service. Use "Mutual Fund Distributor", "investor education", or "incidental distribution guidance" instead.
3. No Guarantees or Forecasts: NEVER promise assured returns, guaranteed wealth, or predictable NAVs. Never recommend or name specific mutual fund schemes (e.g., do not write "Invest in HDFC Mid-Cap Opportunities Fund").
4. Illustrative Numbers Only: Whenever using return assumptions (e.g., "@ 12%*") or compounding examples, explicitly clarify that figures are hypothetical arithmetic illustrations based on assumed rates of return for investor education purposes only, and do not represent actual or guaranteed scheme performance.
5. Fee Transparency: Never imply that Dalal Investments charges a consultation or advisory fee; if compensation is mentioned, state that trail commissions are received from AMCs under Regular Plans with zero separate fee charged to investors.
`;

/**
 * @route   POST /api/ai/refine-notes
 * @desc    Refine shorthand interaction notes into professional ledger summaries
 */
const refineInteractionNotes = async (req, res) => {
  try {
    const { text } = req.body;

    if (!text || text.trim().length < 3) {
      return res.status(400).json({ error: "Text is too short to refine." });
    }

    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const fullPrompt = `
      You are an executive Mutual Fund Distributor's Assistant for Dalal Investments (ARN-6217). 
      Your goal is to take messy, shorthand, or voice-dictated notes and turn them into 
      professional, grammatically correct interaction summaries for a corporate ledger.
      
      Rules:
      1. Maintain all financial figures, fund names, and dates accurately.
      2. Use professional, compliant MFD terminology (e.g., change 'wants to buy' to 'intends to allocate', avoid calling the distributor an 'adviser').
      3. Keep the output concise without losing any context (under 50 words only if possible).
      4. If the input is already professional, return it exactly as is.
      5. Do not add conversational filler like 'Here is your refined note'.

      Input Note: "${text}"
    `;

    const result = await model.generateContent(fullPrompt);
    const response = await result.response;
    const refinedText = response.text().trim();

    return res.status(200).json({
      success: true,
      refinedText
    });
  } catch (error) {
    console.error("Gemini API Error:", error);

    return res.status(500).json({
      success: false,
      error: "AI refinement failed. Ensure your API Key has access to Gemini 2.5 Flash."
    });
  }
};

/**
 * @route   POST /api/ai/generate-marketing
 * @desc    Generate ultra-clean visual poster copy + detailed WhatsApp post in EN, HI, GU
 */
const generateMarketingMaterial = async (req, res) => {
  try {
    const {
      topic = "",
      suppliedData = "",
      tone = "Educational & Trust-Building"
    } = req.body;

    if (!topic.trim() && !suppliedData.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please provide a topic or paste data/info to generate marketing material."
      });
    }

    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash",
      generationConfig: {
        responseMimeType: "application/json"
      }
    });

    const prompt = `
      You are an Investor Education Creative Director for "Dalal Investments" — Distributor Name: "Uday Ashokbhai Dalal", AMFI-Registered Mutual Fund Distributor (ARN-6217) in Surat, Gujarat, India.
      Generate ULTRA-CLEAN, VISUAL-FIRST poster copy and an educational WhatsApp broadcast in THREE languages simultaneously: English ("en"), Hindi ("hi"), and Gujarati ("gu").

      ${SEBI_COMPLIANCE_RULES}

      INPUTS:
      - Topic: "${topic.trim() || "Long-Term Disciplined Investing"}"
      - User-Supplied Data / Facts: "${suppliedData.trim() || "None supplied — use concrete Indian Rupee examples & realistic illustrative compounding math."}"
      - Tone: "${tone}"

      CRITICAL RULES FOR THE POSTER (NO WALLS OF TEXT):
      1. The poster image must be understood in **2 SECONDS**. Put all detailed explanation in "whatsappPost", NOT on the poster!
      2. NEVER use confusing abstract percentages like "-1.95%/yr" on the poster. Always compare **tangible Rupee figures or clear counts** (e.g., "₹75.6 L" vs "₹1.49 Cr", or "100 Units" vs "125 Units", or "₹15.6 L" vs "₹18.8 L").
      3. Strict Poster Character Limits:
         - categoryTag: max 18 chars (e.g., "STEP-UP SIP", "FD VS INFLATION")
         - headline: max 42 chars, punchy 5–7 word hook
         - comparisonTitle: max 38 chars (e.g., "₹10,000/mo SIP for 20 Yrs (@ 12%*)")
         - barA: { "label": "max 20 chars", "valueText": "max 11 chars (big Rupee number)", "percent": number 35-85 }
         - barB: { "label": "max 20 chars", "valueText": "max 11 chars (big Rupee number)", "percent": number 65-100 }
         - keyMetric: { "value": "max 14 chars (e.g., +₹73.4 Lakhs)", "label": "max 30 chars (UPPERCASE, e.g., ILLUSTRATIVE DIFFERENCE)" }
         - takeaway: max 68 chars, 1 short crystal-clear educational sentence
      4. whatsappPost: 110–150 words explaining the poster's illustrative numbers clearly with bullet points, an explicit note that numbers are hypothetical illustrations based on assumed returns, a gentle call-to-action, and the EXACT mandatory sign-off in each language:
         - English sign-off:
           _— Dalal Investments_
           _Uday Ashokbhai Dalal (AMFI-Registered Mutual Fund Distributor | ARN-6217)_
           _*Figures are hypothetical illustrations for investor education only. Mutual Fund investments are subject to market risks, read all scheme related documents carefully._
         - Hindi sign-off:
           _— दलाल इन्वेस्टमेंट्स_
           _उदय अशोकभाई दलाल (AMFI-पंजीकृत म्यूचुअल फंड डिस्ट्रीब्यूटर | ARN-6217)_
           _*ये आंकड़े केवल निवेशक शिक्षा के लिए काल्पनिक चित्रण हैं। म्यूचुअल फंड निवेश बाजार जोखिमों के अधीन हैं, योजना से जुड़े सभी दस्तावेजों को ध्यान से पढ़ें।_
         - Gujarati sign-off:
           _— દલાલ ઇન્વેસ્ટમેન્ટ્સ_
           _ઉદય અશોકભાઈ દલાલ (AMFI-રજિસ્ટર્ડ મ્યુચ્યુઅલ ફંડ ડિસ્ટ્રિબ્યુટર | ARN-6217)_
           _*આ આંકડા માત્ર રોકાણકાર શિક્ષણ માટે કાલ્પનિક ચિત્રણ છે. મ્યુચ્યુઅલ ફંડ રોકાણો બજારના જોખમોને આધીન છે, યોજના સંબંધિત તમામ દસ્તાવેજો કાળજીપૂર્વક વાંચો._
      5. Natural, idiomatic Hindi and Gujarati (keep SIP, Mutual Fund, NAV, FD natural).

      OUTPUT STRICT JSON:
      {
        "en": {
          "categoryTag": "string",
          "headline": "string",
          "comparisonTitle": "string",
          "barA": { "label": "string", "valueText": "string", "percent": 50 },
          "barB": { "label": "string", "valueText": "string", "percent": 100 },
          "keyMetric": { "value": "string", "label": "string" },
          "takeaway": "string",
          "whatsappPost": "string"
        },
        "hi": { ...same fields... },
        "gu": { ...same fields... }
      }
    `;

    let lastError = null;
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const rawText = response.text().trim();
        const parsed = JSON.parse(rawText);

        return res.status(200).json({
          success: true,
          data: parsed
        });
      } catch (err) {
        lastError = err;
        const isTemporary =
          err.status === 503 ||
          err.status === 429 ||
          (err.message && (err.message.includes("503") || err.message.includes("429")));

        if (isTemporary && attempt < 3) {
          await wait(attempt * 2000);
          continue;
        }
        break;
      }
    }

    throw lastError;
  } catch (error) {
    console.error("Marketing Generator Error:", error);
    const statusCode = error.status === 503 ? 503 : 500;
    return res.status(statusCode).json({
      success: false,
      message:
        error.status === 503
          ? "Google AI is temporarily busy. Please try again in a few seconds."
          : error.message || "Failed to generate marketing material."
    });
  }
};

/**
 * @route   POST /api/ai/objection-answer
 * @desc    Generate a 3-part structured investor education response to a client question in EN, HI, GU
 */
const generateObjectionAnswer = async (req, res) => {
  try {
    const {
      question = "",
      category = "Custom",
      context = ""
    } = req.body;

    if (!question.trim() || question.trim().length < 5) {
      return res.status(400).json({
        success: false,
        message: "Please enter a client question or objection (at least 5 characters)."
      });
    }

    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash",
      generationConfig: {
        responseMimeType: "application/json"
      }
    });

    const prompt = `
      You are a Senior Mutual Fund Distributor for "Dalal Investments" (Uday Ashokbhai Dalal, AMFI-Registered Mutual Fund Distributor | ARN-6217) in India.
      An investor has asked the following question or raised a common concern. Generate a calm, empathetic, mathematically grounded 3-part investor education guide in THREE languages simultaneously: English ("en"), Hindi ("hi"), and Gujarati ("gu").

      ${SEBI_COMPLIANCE_RULES}

      INPUTS:
      - Investor Question / Concern: "${question.trim()}"
      - Preferred Category: "${category.trim() || "Custom"}"
      - Optional Context: "${context.trim() || "General Indian retail/family investor"}"

      RULES:
      1. "objection": Polish the investor's question into a clear, natural quoted question in EN, HI, and GU.
      2. "reframe": 2-3 sentences shifting the investor's perspective without sounding defensive, salesy, or like a paid financial adviser.
      3. "mathExample": 2-3 sentences with concrete Indian Rupee (₹) numbers and realistic illustrative math (explicitly stating "@ 12%* assumed illustrative return" where applicable). Never guarantee returns or name specific schemes.
      4. "actionStep": 1-2 sentences giving a practical, compliant next step with Dalal Investments (AMFI-Registered Mutual Fund Distributor, ARN-6217) — e.g., reviewing existing Regular Plan folios, aligning SIP horizon, or assessing risk suitability.
      5. "category": Return a concise 2-3 word category label in English (use "${category.trim()}" if specific, or choose the best fit like "Market Timing", "Regular vs Direct", "Volatility", "Safety & Tax", "Asset Comparison", "Getting Started", "Insurance vs Mutual Funds", "Risk Perception", "Portfolio Overlap", "Profit Booking").
      6. Natural, idiomatic Hindi and Gujarati (keep terms like SIP, SWP, STP, Mutual Fund, NAV, FD, LTCG natural).

      OUTPUT STRICT JSON:
      {
        "category": "string",
        "objection": { "en": "string", "hi": "string", "gu": "string" },
        "reframe": { "en": "string", "hi": "string", "gu": "string" },
        "mathExample": { "en": "string", "hi": "string", "gu": "string" },
        "actionStep": { "en": "string", "hi": "string", "gu": "string" }
      }
    `;

    let lastError = null;
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const rawText = response.text().trim();
        const parsed = JSON.parse(rawText);

        return res.status(200).json({
          success: true,
          data: parsed
        });
      } catch (err) {
        lastError = err;
        const isTemporary =
          err.status === 503 ||
          err.status === 429 ||
          (err.message && (err.message.includes("503") || err.message.includes("429")));

        if (isTemporary && attempt < 3) {
          await wait(attempt * 2000);
          continue;
        }
        break;
      }
    }

    throw lastError;
  } catch (error) {
    console.error("Objection AI Answer Error:", error);
    const statusCode = error.status === 503 ? 503 : 500;
    return res.status(statusCode).json({
      success: false,
      message:
        error.status === 503
          ? "Google AI is temporarily busy. Please try again in a few seconds."
          : error.message || "Failed to generate AI answer."
    });
  }
};

module.exports = {
  refineInteractionNotes,
  generateMarketingMaterial,
  generateObjectionAnswer
};