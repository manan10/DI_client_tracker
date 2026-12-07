const BlogPost = require("../models/BlogPost");

const getSiteBaseUrl = (req) => {
  if (process.env.PUBLIC_SITE_URL) {
    return process.env.PUBLIC_SITE_URL.replace(/\/+$/, "");
  }
  if (process.env.FRONTEND_URL) {
    return process.env.FRONTEND_URL.replace(/\/+$/, "");
  }
  const proto = req.headers["x-forwarded-proto"] || req.protocol || "https";
  const host = req.headers["x-forwarded-host"] || req.get("host");
  return `${proto}://${host}`;
};

const escapeXml = (str = "") =>
  String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");

// @desc    Generate dynamic XML sitemap for Google Search Console
// @route   GET /sitemap.xml
exports.getSitemapXml = async (req, res) => {
  try {
    const baseUrl = getSiteBaseUrl(req);
    const publishedBlogs = await BlogPost.find({ status: "PUBLISHED" })
      .select("slug updatedAt publishedAt")
      .sort({ publishedAt: -1, updatedAt: -1 })
      .lean();

    const nowIso = new Date().toISOString();

    const staticPages = [
      { loc: `${baseUrl}/`, lastmod: nowIso, changefreq: "weekly", priority: "1.0" },
      { loc: `${baseUrl}/blogs`, lastmod: nowIso, changefreq: "daily", priority: "0.9" },
      { loc: `${baseUrl}/investor-tools`, lastmod: nowIso, changefreq: "weekly", priority: "0.8" },
      { loc: `${baseUrl}/about-us`, lastmod: nowIso, changefreq: "monthly", priority: "0.8" },
      { loc: `${baseUrl}/contact`, lastmod: nowIso, changefreq: "monthly", priority: "0.85" }
    ];

    const blogPages = publishedBlogs.map((blog) => ({
      loc: `${baseUrl}/blogs/${encodeURIComponent(blog.slug)}`,
      lastmod: new Date(blog.updatedAt || blog.publishedAt || Date.now()).toISOString(),
      changefreq: "weekly",
      priority: "0.85"
    }));

    const allUrls = [...staticPages, ...blogPages];

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${allUrls
  .map(
    (u) => `  <url>
    <loc>${escapeXml(u.loc)}</loc>
    <lastmod>${escapeXml(u.lastmod)}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`
  )
  .join("\n")}
</urlset>`;

    res.header("Content-Type", "application/xml; charset=utf-8");
    res.header("Cache-Control", "public, max-age=3600");
    return res.status(200).send(xml);
  } catch (err) {
    console.error("❌ Sitemap Generation Error:", err);
    return res.status(500).send("Unable to generate sitemap");
  }
};

// @desc    Serve robots.txt instructing search engines which routes to crawl
// @route   GET /robots.txt
exports.getRobotsTxt = (req, res) => {
  const baseUrl = getSiteBaseUrl(req);
  const content = `User-agent: *
Allow: /
Allow: /blogs
Allow: /blogs/
Allow: /investor-tools
Allow: /about-us
Allow: /contact
Disallow: /api/
Disallow: /login
Disallow: /app-picker
Disallow: /dashboard
Disallow: /directory
Disallow: /client
Disallow: /assess
Disallow: /accounts
Disallow: /tasks
Disallow: /settings

Sitemap: ${baseUrl}/sitemap.xml
`;

  res.header("Content-Type", "text/plain; charset=utf-8");
  return res.status(200).send(content);
};