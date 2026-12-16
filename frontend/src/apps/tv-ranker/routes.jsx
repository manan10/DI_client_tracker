import React, { lazy } from "react";
import { Route } from "react-router-dom";
import TvRankerLayout from "./layouts/TvRankerLayout";

const ShowRaterHome = lazy(() => import("./pages/ShowRaterHome"));
const Lists = lazy(() => import("./pages/Lists"));
const Stats = lazy(() => import("./pages/Stats"));
const Catalog = lazy(() => import("./pages/Catalog"));
const ListDetail = lazy(() => import("./pages/ListDetail"));

export const renderTvRankerRoutes = (ProtectedRoute) => (
  <Route
    element={
      <ProtectedRoute>
        <TvRankerLayout />
      </ProtectedRoute>
    }
  >
    <Route path="/tv-rater" element={<ShowRaterHome />} />
    <Route path="/tv-rater/lists" element={<Lists />} />
    <Route path="/tv-rater/lists/:id" element={<ListDetail />} />
    <Route path="/tv-rater/stats" element={<Stats />} />
    <Route path="/tv-rater/catalog" element={<Catalog />} />
  </Route>
);
