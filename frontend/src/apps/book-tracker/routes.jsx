import React, { lazy } from "react";
import { Route, Navigate } from "react-router-dom";
import BookTrackerLayout from "./layouts/BookTrackerLayout";

const Calendar = lazy(() => import("./pages/Calendar"));
const Books = lazy(() => import("./pages/Books"));
const Journal = lazy(() => import("./pages/Journal"));
const Stats = lazy(() => import("./pages/Stats"));

export const renderBookTrackerRoutes = (ProtectedRoute) => (
  <>
    <Route
      path="/book-tracker"
      element={<Navigate to="/book-tracker/calendar" replace />}
    />
    <Route
      element={
        <ProtectedRoute>
          <BookTrackerLayout />
        </ProtectedRoute>
      }
    >
      <Route path="/book-tracker/calendar" element={<Calendar />} />
      <Route path="/book-tracker/books" element={<Books />} />
      <Route path="/book-tracker/journal" element={<Journal />} />
      <Route path="/book-tracker/stats" element={<Stats />} />
    </Route>
  </>
);
