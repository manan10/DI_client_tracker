/**
 * Controls whether the frontend builds as the public website ("all" / "public-site")
 * or as a standalone single-app deployment (e.g., "book-tracker", "client-tracker").
 */
export const APP_TARGET = import.meta.env.VITE_APP_TARGET || "all";

export const STANDALONE_HOME_ROUTES = {
  "book-tracker": "/book-tracker/calendar",
  "tv-ranker": "/tv-rater",
  "sous-chef": "/sous-chef/recipes",
  "expense-tracker": "/expenses",
  "client-tracker": "/dashboard",
};

export const standaloneHomePath = STANDALONE_HOME_ROUTES[APP_TARGET] || null;
export const isStandaloneTarget = Boolean(standaloneHomePath);
export const PUBLIC_SITE_URL = import.meta.env.VITE_PUBLIC_SITE_URL || "/";
