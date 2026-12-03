const { GoogleGenerativeAI } = require("@google/generative-ai");
const BlogPost = require("../models/BlogPost");

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const slugify = (text) => {
  const base = String(text || "wealth-insight")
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
      const rx = new RegExp(search.trim(), "i");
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
      .select("slug category themeAccent publishedAt content.en.title content.hi.title content.gu.title content.en.readTime")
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
      "wealth-insight";

    const slug = await ensureUniqueSlug(titleSeed);
    const isPublished = payload.status === "PUBLISHED";

    const blog = await BlogPost.create({
      ...payload,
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
      category = "Wealth Strategy",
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
      You are a Senior Financial Educator & Content Strategist writing on behalf of:
      - Firm: Dalal Investment
      - Distributor: Uday Ashokbhai Dalal (AMFI Registered Mutual Fund Distributor | ARN-6217)
      - Contact: +91 98980 65499 (Surat, Gujarat, India)

      Create an authoritative, easy-to-understand, client-friendly investor education blog article in THREE languages simultaneously: English ("en"), Hindi ("hi"), and Gujarati ("gu").

      INPUTS:
      - Topic: "${topic.trim() || category}"
      - Category: "${category}"
      - Reference Data / Notes: "${suppliedData.trim() || "Use realistic, accurate Indian personal finance examples & illustrative compounding math."}"

      WRITING & COMPLIANCE RULES:
      1. Write clearly for Indian families, business owners, and salaried professionals — avoid dry textbook jargon.
      2. Structure the "body" field in clean, readable paragraphs separated by blank lines (use "## Heading" for 3–4 clear subheadings and "• " for bullet points). Keep total length around 350–450 words per language.
      3. Include a concrete "comparisonCallout" comparing two clear numbers (e.g., Regular Flat SIP vs 10% Step-Up SIP, or Bank FD vs Inflation).
      4. SEBI Compliance: NEVER promise guaranteed/assured returns or recommend specific mutual fund schemes. Use "illustrative" for calculations and include a standard SEBI risk note at the end of the article and WhatsApp share message.
      5. Include a ready-to-forward "whatsappShareText" in each language that hooks the reader and links to: ${frontendOrigin}/blogs/${suggestedSlug}
      6. Natural, idiomatic Hindi (Devanagari) and Gujarati (Gujarati script), keeping familiar terms like SIP, Mutual Fund, SWP, NAV, FD natural.

      OUTPUT STRICT JSON:
      {
        "slug": "${suggestedSlug}",
        "category": "${category}",
        "tags": ["SIP", "Wealth Creation", "Financial Planning"],
        "en": {
          "title": "Engaging SEO-friendly headline",
          "subtitle": "Crisp 1-sentence summary hook",
          "readTime": "4 min read",
          "keyTakeaways": ["Point 1", "Point 2", "Point 3"],
          "comparisonCallout": {
            "heading": "Illustrative Comparison",
            "leftLabel": "Option A",
            "leftValue": "₹75.6 L",
            "rightLabel": "Option B",
            "rightValue": "₹1.49 Cr",
            "highlightNote": "+₹73.4 Lakhs extra wealth created"
          },
          "body": "Multi-paragraph article with ## Subheadings and bullet points...",
          "whatsappShareText": "Short persuasive WhatsApp forward with link & Dalal Investment / Uday Ashokbhai Dalal / ARN-6217 signature"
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