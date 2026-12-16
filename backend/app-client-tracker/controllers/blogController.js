const { GoogleGenerativeAI } = require("@google/generative-ai");
const BlogPost = require("../models/BlogPost");

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const SEBI_BLOG_COMPLIANCE_RULES = `
MANDATORY SEBI & AMFI COMPLIANCE RULES (STRICTLY ENFORCED):
1. Distributor Identity: Always identify the firm as "Dalal Investments" and the distributor as "Uday Ashokbhai Dalal, AMFI-Registered Mutual Fund Distributor (ARN-6217)".
2. Prohibited Titles & Advisory Framing: NEVER use restricted SEBI Investment Adviser titles such as "Investment Adviser", "Financial Adviser", "Wealth Adviser", "Financial Planner", "Wealth Coach", or "Advisory" to describe Dalal Investments, Uday Ashokbhai Dalal, or the services offered. Frame content strictly around "investor education" and "mutual fund distribution".
3. No Specific Scheme Recommendations or Return Guarantees: NEVER recommend, rank, or name specific mutual fund schemes (e.g., do not write "Invest in SBI Bluechip Fund"). NEVER promise assured, guaranteed, or predictable returns.
4. Illustrative Numbers & Assumed Returns Only: Whenever using return percentages (e.g., "@ 12%*") or Rupee compounding tables in "comparisonCallout" or "body", explicitly state that all figures are hypothetical arithmetic illustrations based on assumed rates of return for investor education purposes only, and do not represent actual scheme performance or guaranteed future outcomes.
5. Fee Transparency: Never imply that Dalal Investments charges a consultation or advisory fee; if compensation is mentioned, state that trail commissions are earned from Asset Management Companies (AMCs) under Regular Plans with zero separate fee charged to investors.
6. Mandatory Statutory End-Note: End the "body" in each language with a concise statutory risk & illustration disclosure, and include the exact mandatory SEBI sign-off in "whatsappShareText".
`;

const slugify = (text) => {
  const base = String(text || "investor-insight")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 70);
  return base || `article-${Date.now().toString().slice(-6)}`;
};

const ensureUniqueSlug = async (desiredSlug, excludeId = null) => {
  let candidate = slugify(desiredSlug);
  let counter = 1;
  while (true) {
    const query = { slug: candidate };
    if (excludeId) query._id = { $ne: excludeId };
    const exists = await BlogPost.findOne(query).select("_id").lean();
    if (!exists) return candidate;
    counter += 1;
    candidate = `${slugify(desiredSlug)}-${counter}`;
  }
};

/**
 * @desc    Public: List all published blog posts
 * @route   GET /api/blogs/public
 */
exports.getPublicBlogs = async (req, res) => {
  try {
    const { category, search } = req.query;
    const query = { status: "PUBLISHED" };

    if (category && category !== "ALL") {
      query.category = category;
    }

    if (search && search.trim()) {
      const escaped = String(search).trim().slice(0, 100).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const rx = new RegExp(escaped, "i");
      query.$or = [
        { "content.en.title": rx },
        { "content.hi.title": rx },
        { "content.gu.title": rx },
        { "content.en.subtitle": rx },
        { category: rx },
        { tags: rx }
      ];
    }

    const blogs = await BlogPost.find(query)
      .sort({ featured: -1, publishedAt: -1, createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      count: blogs.length,
      data: blogs
    });
  } catch (error) {
    console.error("Get Public Blogs Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to load articles"
    });
  }
};

/**
 * @desc    Public: Get single published blog post by slug (increments views)
 * @route   GET /api/blogs/public/:slug
 */
exports.getPublicBlogBySlug = async (req, res) => {
  try {
    const blog = await BlogPost.findOneAndUpdate(
      { slug: req.params.slug.toLowerCase(), status: "PUBLISHED" },
      { $inc: { views: 1 } },
      { new: true }
    ).lean();

    if (!blog) {
      return res.status(404).json({
        success: false,
        message: "Article not found or no longer published."
      });
    }

    // Fetch up to 3 related published articles
    const related = await BlogPost.find({
      _id: { $ne: blog._id },
      status: "PUBLISHED"
    })
      .sort({ publishedAt: -1 })
      .limit(3)
      .select(
        "slug category themeAccent publishedAt content.en.title content.hi.title content.gu.title content.en.readTime"
      )
      .lean();

    return res.status(200).json({
      success: true,
      data: blog,
      related
    });
  } catch (error) {
    console.error("Get Public Blog By Slug Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to load article"
    });
  }
};

/**
 * @desc    Admin: List all blogs (drafts + published)
 * @route   GET /api/blogs
 */
exports.getAllBlogsAdmin = async (req, res) => {
  try {
    const blogs = await BlogPost.find({})
      .sort({ updatedAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      count: blogs.length,
      data: blogs
    });
  } catch (error) {
    console.error("Admin Get Blogs Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch blog posts"
    });
  }
};

/**
 * @desc    Admin: Create a new blog post
 * @route   POST /api/blogs
 */
exports.createBlog = async (req, res) => {
  try {
    const payload = req.body || {};
    const titleSeed =
      payload.slug ||
      payload.content?.en?.title ||
      payload.category ||
      "investor-insight";

    const slug = await ensureUniqueSlug(titleSeed);
    const isPublished = payload.status === "PUBLISHED";

    const blog = await BlogPost.create({
      ...payload,
      firmName: payload.firmName || "Dalal Investments",
      slug,
      publishedAt: isPublished ? payload.publishedAt || new Date() : null
    });

    return res.status(201).json({
      success: true,
      message: isPublished ? "Article published!" : "Draft saved!",
      data: blog
    });
  } catch (error) {
    console.error("Create Blog Error:", error);
    return res.status(400).json({
      success: false,
      message: error.message || "Failed to save article"
    });
  }
};

/**
 * @desc    Admin: Update an existing blog post
 * @route   PUT /api/blogs/:id
 */
exports.updateBlog = async (req, res) => {
  try {
    const existing = await BlogPost.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Article not found"
      });
    }

    const payload = req.body || {};
    let slug = existing.slug;
    if (payload.slug && payload.slug !== existing.slug) {
      slug = await ensureUniqueSlug(payload.slug, existing._id);
    }

    const nextStatus = payload.status || existing.status;
    let publishedAt = existing.publishedAt;
    if (nextStatus === "PUBLISHED" && !publishedAt) {
      publishedAt = new Date();
    }

    Object.assign(existing, {
      ...payload,
      slug,
      status: nextStatus,
      publishedAt
    });

    await existing.save();

    return res.status(200).json({
      success: true,
      message: "Article updated!",
      data: existing
    });
  } catch (error) {
    console.error("Update Blog Error:", error);
    return res.status(400).json({
      success: false,
      message: error.message || "Failed to update article"
    });
  }
};

/**
 * @desc    Admin: Delete a blog post
 * @route   DELETE /api/blogs/:id
 */
exports.deleteBlog = async (req, res) => {
  try {
    const deleted = await BlogPost.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "Article not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Article deleted"
    });
  } catch (error) {
    console.error("Delete Blog Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to delete article"
    });
  }
};

/**
 * @desc    Admin: Generate full multilingual blog post (EN, HI, GU) using Gemini
 * @route   POST /api/blogs/ai-draft
 */
exports.generateBlogDraftWithAI = async (req, res) => {
  try {
    const {
      topic = "",
      suppliedData = "",
      category = "SIP & Goal Investing",
      frontendOrigin = "https://dalalinvestment.in"
    } = req.body;

    if (!topic.trim() && !suppliedData.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please enter a topic or paste reference notes first."
      });
    }

    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash",
      generationConfig: {
        responseMimeType: "application/json"
      }
    });

    const suggestedSlug = slugify(topic || category);

    const prompt = `
      You are a Senior Investor Education Writer drafting an educational guide on behalf of:
      - Firm: Dalal Investments
      - Distributor: Uday Ashokbhai Dalal (AMFI-Registered Mutual Fund Distributor | ARN-6217)
      - Contact: +91 98980 65499 (Surat, Gujarat, India)

      ${SEBI_BLOG_COMPLIANCE_RULES}

      Create an authoritative, easy-to-understand, client-friendly investor education blog article in THREE languages simultaneously: English ("en"), Hindi ("hi"), and Gujarati ("gu").

      INPUTS:
      - Topic: "${topic.trim() || category}"
      - Category: "${category}"
      - Reference Data / Notes: "${suppliedData.trim() || "Use realistic, accurate Indian personal finance examples & illustrative compounding math."}"

      WRITING & STRUCTURE RULES:
      1. Write clearly for Indian families, business owners, and salaried professionals — avoid dry textbook jargon.
      2. Structure the "body" field in clean, readable paragraphs separated by blank lines (use "## Heading" for 3–4 clear subheadings and "• " for bullet points). Keep total length around 350–450 words per language.
      3. Include a concrete "comparisonCallout" comparing two clear illustrative figures (e.g., Flat Monthly SIP vs 10% Annual Step-Up SIP at an assumed 12%* return, or Bank FD vs Inflation). Explicitly include "*" on assumed return rates.
      4. End the "body" in each language with a short bolded note reminding readers that all numbers are hypothetical arithmetic illustrations based on assumed returns for investor education only, and Mutual Fund investments are subject to market risks.
      5. Include a ready-to-forward "whatsappShareText" in each language that hooks the reader, links to ${frontendOrigin}/blogs/${suggestedSlug}, and ends with the exact compliant sign-off:
         - English:
           _— Dalal Investments | Uday Ashokbhai Dalal (AMFI-Registered Mutual Fund Distributor • ARN-6217)_
           _*Illustrations shown are based on assumed returns for educational purposes only. Mutual Fund investments are subject to market risks, read all scheme related documents carefully._
         - Hindi:
           _— दलाल इन्वेस्टमेंट्स | उदय अशोकभाई दलाल (AMFI-पंजीकृत म्यूचुअल फंड डिस्ट्रीब्यूटर • ARN-6217)_
           _*दर्शाए गए उदाहरण केवल शैक्षिक उद्देश्य से अनुमानित रिटर्न पर आधारित हैं। म्यूचुअल फंड निवेश बाजार जोखिमों के अधीन हैं, योजना से जुड़े सभी दस्तावेजों को ध्यान से पढ़ें।_
         - Gujarati:
           _— દલાલ ઇન્વેસ્ટમેન્ટ્સ | ઉદય અશોકભાઈ દલાલ (AMFI-રજિસ્ટર્ડ મ્યુચ્યુઅલ ફંડ ડિસ્ટ્રિબ્યુટર • ARN-6217)_
           _*દર્શાવેલ ઉદાહરણો માત્ર શૈક્ષણિક હેતુથી અંદાજિત વળતર પર આધારિત છે. મ્યુચ્યુઅલ ફંડ રોકાણો બજારના જોખમોને આધીન છે, યોજના સંબંધિત તમામ દસ્તાવેજો કાળજીપૂર્વક વાંચો._
      6. Natural, idiomatic Hindi (Devanagari) and Gujarati (Gujarati script), keeping familiar terms like SIP, Mutual Fund, SWP, NAV, FD natural.

      OUTPUT STRICT JSON:
      {
        "slug": "${suggestedSlug}",
        "category": "${category}",
        "tags": ["SIP", "Mutual Funds", "Investor Education"],
        "en": {
          "title": "Engaging SEO-friendly headline",
          "subtitle": "Crisp 1-sentence summary hook",
          "readTime": "4 min read",
          "keyTakeaways": ["Point 1", "Point 2", "Point 3"],
          "comparisonCallout": {
            "heading": "Illustrative Comparison (Assumed 12%* p.a.)",
            "leftLabel": "Option A",
            "leftValue": "₹75.6 L",
            "rightLabel": "Option B",
            "rightValue": "₹1.49 Cr",
            "highlightNote": "+₹73.4 Lakhs illustrative difference*"
          },
          "body": "Multi-paragraph educational article with ## Subheadings, bullet points, and final illustrative-numbers & market-risk note...",
          "whatsappShareText": "Short persuasive WhatsApp forward with link & mandatory SEBI sign-off"
        },
        "hi": { ...exact same structure in Hindi... },
        "gu": { ...exact same structure in Gujarati... }
      }
    `;

    let lastError = null;
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const parsed = JSON.parse(response.text().trim());

        return res.status(200).json({
          success: true,
          data: parsed
        });
      } catch (err) {
        lastError = err;
        const isTemp =
          err.status === 503 ||
          err.status === 429 ||
          (err.message && (err.message.includes("503") || err.message.includes("429")));
        if (isTemp && attempt < 3) {
          await wait(attempt * 2000);
          continue;
        }
        break;
      }
    }

    throw lastError;
  } catch (error) {
    console.error("Generate Blog Draft Error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to generate blog draft"
    });
  }
};