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
import AppLaunchSplash from "./shared/components/AppLaunchSplash";
import { renderClientTrackerRoutes } from "./apps/client-tracker/routes";
import { renderExpenseTrackerRoutes } from "./apps/expense-tracker/routes";
import { renderTvRankerRoutes } from "./apps/tv-ranker/routes";
import { renderSousChefRoutes } from "./apps/sous-chef/routes";
import { renderBookTrackerRoutes } from "./apps/book-tracker/routes";

// Shared Pages
const Auth = lazy(() => import("./shared/pages/Auth"));
const BookmarkdAuth = lazy(() => import("./apps/book-tracker/pages/Auth"));
const PlottwistAuth = lazy(() => import("./apps/tv-ranker/pages/Auth"));
const SousChefAuth = lazy(() => import("./apps/sous-chef/pages/Auth"));
const KharchaAuth = lazy(() => import("./apps/expense-tracker/pages/Auth"));
const AppPicker = lazy(() => import("./shared/pages/AppPicker"));
const Settings = lazy(() => import("./shared/pages/Settings"));
const WorkspaceHandoff = lazy(() => import("./shared/pages/WorkspaceHandoff"));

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
  const isStandalone =
    isBookTrackerStandalone ||
    isTvRankerStandalone ||
    isSousChefStandalone ||
    isExpenseTrackerStandalone;

  useEffect(() => {
    if (!isStandalone) return;

    const metaDesc = document.querySelector("meta[name='description']");
    const favicon = document.querySelector("link[rel~='icon']");

    if (isBookTrackerStandalone) {
      document.title = "Bookmarkd By MD — Personal Library & Reading Habit";
      if (favicon) {
        const svg = encodeURIComponent(
          `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="8" fill="#3B2B22"/><path d="M6 9c3.5-1.2 7.2-.8 10 1 2.8-1.8 6.5-2.2 10-1v14c-3.5-1.2-7.2-.8-10 1-2.8-1.8-6.5-2.2-10-1V9z" fill="#F5E6CC" stroke="#D9B675" stroke-width="1.2" stroke-linejoin="round"/><path d="M16 10v14" stroke="#CBBFA8" stroke-width="1"/><path d="M18.5 9.2h3.8v14.2l-1.9-1.6-1.9 1.6V9.2z" fill="#8E2D38"/></svg>`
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
      if (metaDesc) {
        metaDesc.setAttribute(
          "content",
          "PlotTwist — Rate movies and TV shows, rank your favorites, and keep a clean personal watchlist."
        );
      }
    } else if (isSousChefStandalone) {
      document.title = "Sous Chef — Culinary & Recipe Vault";
      if (metaDesc) {
        metaDesc.setAttribute(
          "content",
          "Sous Chef — Curate family recipes, scale portions dynamically, match pantry items, and cook hands-free."
        );
      }
    } else if (isExpenseTrackerStandalone) {
      document.title = "Kharcha Paani — Household Ledger";
      if (metaDesc) {
        metaDesc.setAttribute(
          "content",
          "Kharcha Paani — Cash reserves, active accounts, and monthly household spending in one editorial ledger."
        );
      }
    }
  }, [
    isStandalone,
    isBookTrackerStandalone,
    isTvRankerStandalone,
    isSousChefStandalone,
    isExpenseTrackerStandalone,
  ]);

  return (
    <AuthProvider>
      <Toaster position="top-right" richColors expand={true} />
      <Router>
        <ScrollToTop />
        {!isStandalone && <PublicRouteTransition />}
        <AppLaunchSplash />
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
              ) : (
                <>
                  {/* Public Site Routes */}
                  {renderPublicSiteRoutes()}

                  {/* Shared Routes */}
                  <Route path="/workspace" element={<WorkspaceHandoff />} />
                  <Route path="/login" element={<Auth />} />
                  <Route
                    path="/app-picker"
                    element={
                      <ProtectedRoute>
                        <AppPicker />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/settings"
                    element={
                      <ProtectedRoute>
                        <Settings />
                      </ProtectedRoute>
                    }
                  />

                  {/* Mini-App Route Suites */}
                  {renderClientTrackerRoutes(ProtectedRoute)}
                  {renderExpenseTrackerRoutes(ProtectedRoute)}
                  {renderTvRankerRoutes(ProtectedRoute)}
                  {renderSousChefRoutes(ProtectedRoute)}
                  <Route path="*" element={<Navigate to="/" />} />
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