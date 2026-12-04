const { GoogleGenerativeAI } = require("@google/generative-ai");

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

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
      You are a high-end Mutual Fund Distributor's Assistant. 
      Your goal is to take messy, shorthand, or voice-dictated notes and turn them into 
      professional, grammatically correct interaction summaries for a corporate ledger.
      
      Rules:
      1. Maintain all financial figures, fund names, and dates.
      2. Use professional terminology (e.g., change 'wants to buy' to 'intends to allocate').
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
      You are an Advertising Creative Director for "Dalal Investment" — Distributor Name: "Uday Ashokbhai Dalal", AMFI-Registered Mutual Fund Distributor (ARN-6217) in Surat, Gujarat, India.
      Generate ULTRA-CLEAN, VISUAL-FIRST poster copy and a persuasive WhatsApp broadcast in THREE languages simultaneously: English ("en"), Hindi ("hi"), and Gujarati ("gu").

      INPUTS:
      - Topic: "${topic.trim() || "Long-Term Wealth Creation"}"
      - User-Supplied Data / Facts: "${suppliedData.trim() || "None supplied — use concrete Indian Rupee examples & realistic illustrative compounding math."}"
      - Tone: "${tone}"

      CRITICAL RULES FOR THE POSTER (NO WALLS OF TEXT):
      1. The poster image must be understood in **2 SECONDS**. Put all detailed explanation in "whatsappPost", NOT on the poster!
      2. NEVER use confusing abstract percentages like "-1.95%/yr" on the poster. Always compare **tangible Rupee figures or clear counts** (e.g., "₹75.6 L" vs "₹1.49 Cr", or "100 Units" vs "125 Units", or "₹15.6 L" vs "₹18.8 L").
      3. Strict Poster Character Limits:
         - categoryTag: max 18 chars (e.g., "STEP-UP SIP", "FD VS INFLATION")
         - headline: max 42 chars, punchy 5–7 word hook
         - comparisonTitle: max 38 chars (e.g., "₹10,000/mo SIP for 20 Years (@ 12%*)")
         - barA: { "label": "max 20 chars", "valueText": "max 11 chars (big Rupee number)", "percent": number 35-85 }
         - barB: { "label": "max 20 chars", "valueText": "max 11 chars (big Rupee number)", "percent": number 65-100 }
         - keyMetric: { "value": "max 14 chars (e.g., +₹73.4 Lakhs)", "label": "max 30 chars (UPPERCASE, e.g., EXTRA WEALTH CREATED)" }
         - takeaway: max 68 chars, 1 short crystal-clear sentence
      4. SEBI Compliance: Never guarantee returns or name specific mutual fund schemes. Use "illustrative" / "*" where appropriate.
      5. whatsappPost: 110–150 words explaining the poster's numbers clearly with bullet points, a call-to-action, and the EXACT mandatory sign-off in each language:
         - English sign-off:
           _— Dalal Investment_
           _Uday Ashokbhai Dalal (AMFI Registered Mutual Fund Distributor | ARN-6217)_
           _*Mutual Fund investments are subject to market risks, read all scheme related documents carefully._
         - Hindi sign-off:
           _— दलाल इन्वेस्टमेंट_
           _उदय अशोकभाई दलाल (AMFI रजिस्टर्ड म्यूचुअल फंड डिस्ट्रीब्यूटर | ARN-6217)_
           _*म्यूचुअल फंड निवेश बाजार जोखिमों के अधीन हैं।_
         - Gujarati sign-off:
           _— દલાલ ઇન્વેસ્ટમેન્ટ_
           _ઉદય અશોકભાઈ દલાલ (AMFI રજિસ્ટર્ડ મ્યુચ્યુઅલ ફંડ ડિસ્ટ્રિબ્યુટર | ARN-6217)_
           _*મ્યુચ્યુઅલ ફંડ રોકાણો બજારના જોખમોને આધીન છે._
      6. Natural, idiomatic Hindi and Gujarati (keep SIP, Mutual Fund, NAV, FD natural).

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
 * @desc    Generate a 3-part structured advisory response to a client objection in EN, HI, GU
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
      You are a Senior Mutual Fund Distributor & Behavioral Wealth Coach for "Dalal Investments" (Uday Ashokbhai Dalal, AMFI-Registered Mutual Fund Distributor | ARN-6217) in India.
      A client has asked the following question or raised this objection. Generate a calm, empathetic, mathematically grounded 3-part advisory playbook entry in THREE languages simultaneously: English ("en"), Hindi ("hi"), and Gujarati ("gu").

      INPUTS:
      - Client Question / Objection: "${question.trim()}"
      - Preferred Category: "${category.trim() || "Custom"}"
      - Optional Client Context: "${context.trim() || "General Indian retail/HNI investor"}"

      RULES:
      1. "objection": Polish the client's question into a clear, natural quoted question in EN, HI, and GU.
      2. "reframe": 2-3 sentences shifting the client's mindset without sounding defensive or salesy.
      3. "mathExample": 2-3 sentences with concrete Indian Rupee (₹) numbers, realistic illustrative math (e.g. @ 12%* CAGR, inflation %, tax slab impact, or compounding timeline). Never guarantee returns or name specific schemes.
      4. "actionStep": 1-2 sentences giving a practical, actionable next step with Dalal Investments.
      5. "category": Return a concise 2-3 word category label in English (use "${category.trim()}" if specific, or choose the best fit like "Market Timing", "Fees & Value", "Volatility", "Safety & Tax", "Asset Comparison", "Getting Started", "Insurance vs Investment", "Risk Perception", "Portfolio Overlap", "Profit Booking").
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