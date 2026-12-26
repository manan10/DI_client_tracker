import React, { lazy, Suspense, useEffect } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  useLocation,
  useNavigationType,
} from "react-router-dom";
import { Toaster } from "sonner";

import { AuthProvider, useAuth } from "./shared/hooks/useAuth";
import { APP_TARGET, standaloneHomePath } from "./shared/config/appTarget";

// Modular App Routes
import { renderPublicSiteRoutes } from "./apps/public-site/routes";
import PublicRouteTransition from "./apps/public-site/components/PublicRouteTransition";
import { renderClientTrackerRoutes } from "./apps/client-tracker/routes";
import { renderExpenseTrackerRoutes } from "./apps/expense-tracker/routes";
import KharchaSplash from "./apps/expense-tracker/components/KharchaSplash";
import { renderTvRankerRoutes } from "./apps/tv-ranker/routes";
import { renderSousChefRoutes } from "./apps/sous-chef/routes";
import { renderBookTrackerRoutes } from "./apps/book-tracker/routes";

// Shared Pages
const Auth = lazy(() => import("./shared/pages/Auth"));
const BookmarkdAuth = lazy(() => import("./apps/book-tracker/pages/Auth"));
const PlottwistAuth = lazy(() => import("./apps/tv-ranker/pages/Auth"));
const SousChefAuth = lazy(() => import("./apps/sous-chef/pages/Auth"));
const KharchaAuth = lazy(() => import("./apps/expense-tracker/pages/Auth"));
const Settings = lazy(() => import("./shared/pages/Settings"));

const PageLoader = () => (
  <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 dark:bg-[#0B1120]">
    <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mb-4" />
    <p className="font-black uppercase text-xs tracking-[0.3em] text-slate-400">
      Loading Module...
    </p>
  </div>
);

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center font-black uppercase text-slate-400 tracking-widest">
        Verifying Session...
      </div>
    );
  }

  return isAuthenticated ? children : <Navigate to="/login" />;
};

const ScrollToTop = () => {
  const { pathname } = useLocation();
  const navType = useNavigationType();

  useEffect(() => {
    if (navType !== "POP") {
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  }, [pathname, navType]);

  return null;
};

function App() {
  const isBookTrackerStandalone = APP_TARGET === "book-tracker";
  const isTvRankerStandalone = APP_TARGET === "tv-ranker";
  const isSousChefStandalone = APP_TARGET === "sous-chef";
  const isExpenseTrackerStandalone = APP_TARGET === "expense-tracker";
  const isClientTrackerStandalone = APP_TARGET === "client-tracker";
  const isStandalone =
    isBookTrackerStandalone ||
    isTvRankerStandalone ||
    isSousChefStandalone ||
    isExpenseTrackerStandalone ||
    isClientTrackerStandalone;

  useEffect(() => {
    if (!isStandalone) return;

    const metaDesc = document.querySelector("meta[name='description']");
    const favicon = document.querySelector("link[rel~='icon']");

    if (isBookTrackerStandalone) {
      document.title = "Bookmarkd By MD — Personal Library & Reading Habit";
      if (favicon) {
        const svg = encodeURIComponent(
          `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path d="M3 6.5c4.5-1.6 9.4-1.1 13 1.4 3.6-2.5 8.5-3 13-1.4v18.5c-4.5-1.6-9.4-1.1-13 1.4-3.6-2.5-8.5-3-13-1.4V6.5z" fill="#F5E6CC" stroke="#5C3A21" stroke-width="1.8" stroke-linejoin="round"/><path d="M16 7.9v18.5" stroke="#B8A992" stroke-width="1.3"/><path d="M19.2 6.8h4.8v18.4l-2.4-2.1-2.4 2.1V6.8z" fill="#7C2D36"/></svg>`
        );
        favicon.type = "image/svg+xml";
        favicon.href = `data:image/svg+xml,${svg}`;
      }
      if (metaDesc) {
        metaDesc.setAttribute(
          "content",
          "Bookmarkdbymd — Your personal library, daily reading calendar, literary journal, and reading stats."
        );
      }
    } else if (isTvRankerStandalone) {
      document.title = "PlotTwist — Screen Vault & Watchlist";
      if (favicon) {
        const svg = encodeURIComponent(
          `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><g transform="translate(4 10) rotate(-12 12 2)"><rect x="0" y="0" width="24" height="5.5" rx="1.5" fill="#0F172A"/><path d="M3 0h4l-2 5.5H1z" fill="#DB2777"/><path d="M10 0h4l-2 5.5H8z" fill="#F59E0B"/><path d="M17 0h4l-2 5.5h-4z" fill="#F8FAFC"/></g><rect x="4" y="12" width="24" height="16" rx="3" fill="#0F172A"/><circle cx="16" cy="20" r="5" fill="#DB2777"/><path d="M14.5 17.6l4.4 2.4-4.4 2.4z" fill="#FFFFFF"/></svg>`
        );
        favicon.type = "image/svg+xml";
        favicon.href = `data:image/svg+xml,${svg}`;
      }
      if (metaDesc) {
        metaDesc.setAttribute(
          "content",
          "PlotTwist — Rate movies and TV shows, rank your favorites, and keep a clean personal watchlist."
        );
      }
    } else if (isSousChefStandalone) {
      document.title = "Sous Chef — Culinary & Recipe Vault";
      if (favicon) {
        const svg = encodeURIComponent(
          `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path d="M8.5 18.5C4.8 17.6 3.5 13 6 9.8c1.6-2 4.4-2.3 5.8-1.6C13 5.4 19 5.4 20.2 8.2c1.4-.7 4.2-.4 5.8 1.6 2.5 3.2 1.2 7.8-2.5 8.7L23 24.5c0 1.1-.9 2-2 2H11c-1.1 0-2-.9-2-2l-.5-6z" fill="#FFFFFF" stroke="#1C1917" stroke-width="1.8" stroke-linejoin="round"/><rect x="9.2" y="21" width="13.6" height="4" rx="1" fill="#D97706"/></svg>`
        );
        favicon.type = "image/svg+xml";
        favicon.href = `data:image/svg+xml,${svg}`;
      }
      if (metaDesc) {
        metaDesc.setAttribute(
          "content",
          "Sous Chef — Curate family recipes, scale portions dynamically, match pantry items, and cook hands-free."
        );
      }
    } else if (isExpenseTrackerStandalone) {
      document.title = "Kharcha Paani — Household Ledger";
      if (favicon) {
        const svg = encodeURIComponent(
          `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><g transform="rotate(-10 15 15)"><rect x="3" y="7" width="23" height="14" rx="2.5" fill="#E8F0E7" stroke="#15803D" stroke-width="1.8"/><rect x="16" y="7.8" width="2.2" height="12.4" fill="#F59E0B" opacity="0.85"/><path d="M8.5 11.5h5M8.5 13.8h5M10 11.5c2 0 2.6 1.2 1.8 2.4-.6.9-1.7 1.2-3.3 1.2l3.8 3.2" fill="none" stroke="#143326" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></g><circle cx="22.5" cy="21.5" r="7" fill="#F59E0B" stroke="#92400E" stroke-width="1.4"/><path d="M19.8 18.8h5.4M19.8 20.8h5.4M21.2 18.8c1.8 0 2.4 1 1.7 2.2-.5.8-1.5 1.1-3.1 1.1l3.6 3" fill="none" stroke="#78350F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`
        );
        favicon.type = "image/svg+xml";
        favicon.href = `data:image/svg+xml,${svg}`;
      }
      if (metaDesc) {
        metaDesc.setAttribute(
          "content",
          "Kharcha Paani — Cash reserves, active accounts, and monthly household spending in one editorial ledger."
        );
      }
    } else if (isClientTrackerStandalone) {
      document.title = "Dalal Investments Co-Pilot";
      if (favicon) {
        const svg = encodeURIComponent(
          `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect x="4" y="18" width="5.5" height="10" rx="1.5" fill="#0284C7"/><rect x="13" y="13" width="5.5" height="15" rx="1.5" fill="#0EA5E9"/><rect x="22" y="8" width="5.5" height="20" rx="1.5" fill="#38BDF8"/><path d="M4 14.5L13 9.5L18 11.5L27.5 4" fill="none" stroke="#F59E0B" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M23 3.5h5v5" fill="none" stroke="#F59E0B" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`
        );
        favicon.type = "image/svg+xml";
        favicon.href = `data:image/svg+xml,${svg}`;
      }
      if (metaDesc) {
        metaDesc.setAttribute(
          "content",
          "Dalal Investments Co-Pilot — Internal Mutual Fund & Client CRM Portal."
        );
      }
    }
  }, [
    isStandalone,
    isBookTrackerStandalone,
    isTvRankerStandalone,
    isSousChefStandalone,
    isExpenseTrackerStandalone,
    isClientTrackerStandalone,
  ]);

  return (
    <AuthProvider>
      <Toaster position="top-right" richColors expand={true} />
      <Router>
        <ScrollToTop />
        {(isExpenseTrackerStandalone ||
          window.location.pathname.startsWith("/expenses")) && <KharchaSplash />}
        {!isStandalone && <PublicRouteTransition />}
        <div className="min-h-screen bg-gray-50">
          <Suspense fallback={<PageLoader />}>
            <Routes>
              {isBookTrackerStandalone ? (
                <>
                  <Route path="/login" element={<BookmarkdAuth />} />
                  <Route
                    path="/settings"
                    element={
                      <ProtectedRoute>
                        <Settings />
                      </ProtectedRoute>
                    }
                  />
                  {renderBookTrackerRoutes(ProtectedRoute)}
                  <Route
                    path="*"
                    element={<Navigate to={standaloneHomePath} replace />}
                  />
                </>
              ) : isTvRankerStandalone ? (
                <>
                  <Route path="/login" element={<PlottwistAuth />} />
                  <Route
                    path="/settings"
                    element={
                      <ProtectedRoute>
                        <Settings />
                      </ProtectedRoute>
                    }
                  />
                  {renderTvRankerRoutes(ProtectedRoute)}
                  <Route
                    path="*"
                    element={<Navigate to={standaloneHomePath} replace />}
                  />
                </>
              ) : isSousChefStandalone ? (
                <>
                  <Route path="/login" element={<SousChefAuth />} />
                  <Route
                    path="/settings"
                    element={
                      <ProtectedRoute>
                        <Settings />
                      </ProtectedRoute>
                    }
                  />
                  {renderSousChefRoutes(ProtectedRoute)}
                  <Route
                    path="*"
                    element={<Navigate to={standaloneHomePath} replace />}
                  />
                </>
              ) : isExpenseTrackerStandalone ? (
                <>
                  <Route path="/login" element={<KharchaAuth />} />
                  <Route
                    path="/settings"
                    element={
                      <ProtectedRoute>
                        <Settings />
                      </ProtectedRoute>
                    }
                  />
                  {renderExpenseTrackerRoutes(ProtectedRoute)}
                  <Route
                    path="*"
                    element={<Navigate to={standaloneHomePath} replace />}
                  />
                </>
              ) : isClientTrackerStandalone ? (
                <>
                  <Route path="/login" element={<Auth />} />
                  <Route
                    path="/settings"
                    element={
                      <ProtectedRoute>
                        <Settings />
                      </ProtectedRoute>
                    }
                  />
                  {renderClientTrackerRoutes(ProtectedRoute)}
                  <Route
                    path="*"
                    element={<Navigate to={standaloneHomePath} replace />}
                  />
                </>
              ) : (
                <>
                  {/* Public Website Routes Only */}
                  {renderPublicSiteRoutes()}
                  <Route path="*" element={<Navigate to="/" replace />} />
                </>
              )}
            </Routes>
          </Suspense>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;