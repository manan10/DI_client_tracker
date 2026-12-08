import { useEffect } from "react";

const upsertMeta = (attrName, attrValue, content) => {
  if (!content) return;
  let tag = document.head.querySelector(`meta[${attrName}="${attrValue}"]`);
  if (!tag) {
    tag = document.createElement("meta");
    tag.setAttribute(attrName, attrValue);
    document.head.appendChild(tag);
  }
  tag.setAttribute("content", content);
};

const upsertCanonical = (href) => {
  if (!href) return;
  let link = document.head.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement("link");
    link.setAttribute("rel", "canonical");
    document.head.appendChild(link);
  }
  link.setAttribute("href", href);
};

const OG_LOCALES = {
  en: "en_IN",
  hi: "hi_IN",
  gu: "gu_IN"
};

const SeoHead = ({
  title,
  description,
  canonicalUrl,
  ogType = "website",
  ogImage,
  robots = "index, follow",
  lang = "en",
  jsonLd = null
}) => {
  useEffect(() => {
    if (title) {
      document.title = title;
    }

    const resolvedLang = lang || "en";
    document.documentElement.lang = resolvedLang;

    const resolvedUrl = canonicalUrl || window.location.href.split("?")[0];
    const resolvedImage = ogImage || `${window.location.origin}/logo.png`;

    upsertMeta("name", "description", description);
    upsertMeta("name", "robots", robots);
    upsertMeta("property", "og:site_name", "Dalal Investments");
    upsertMeta("property", "og:locale", OG_LOCALES[resolvedLang] || "en_IN");
    upsertMeta("property", "og:title", title);
    upsertMeta("property", "og:description", description);
    upsertMeta("property", "og:type", ogType);
    upsertMeta("property", "og:url", resolvedUrl);
    upsertMeta("property", "og:image", resolvedImage);
    upsertMeta("name", "twitter:card", "summary_large_image");
    upsertMeta("name", "twitter:title", title);
    upsertMeta("name", "twitter:description", description);
    upsertMeta("name", "twitter:image", resolvedImage);

    upsertCanonical(resolvedUrl);

    const staticScriptEl = document.getElementById("dalal-static-jsonld");
    const scriptId = "dalal-seo-jsonld";
    let scriptEl = document.getElementById(scriptId);

    if (jsonLd) {
      if (staticScriptEl) {
        staticScriptEl.remove();
      }
      if (!scriptEl) {
        scriptEl = document.createElement("script");
        scriptEl.id = scriptId;
        scriptEl.type = "application/ld+json";
        document.head.appendChild(scriptEl);
      }
      scriptEl.textContent = JSON.stringify(jsonLd);
    } else if (scriptEl) {
      scriptEl.remove();
    }
  }, [title, description, canonicalUrl, ogType, ogImage, robots, lang, jsonLd]);

  return null;
};

export default SeoHead;