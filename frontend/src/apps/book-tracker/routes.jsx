import React, { lazy } from "react";
import { Route, Navigate } from "react-router-dom";

const Calendar = lazy(() => import("./pages/Calendar"));
const Books = lazy(() => import("./pages/Books"));
const Stats = lazy(() => import("./pages/Stats"));

export const renderBookTrackerRoutes = (ProtectedRoute) => (
  <>
    <Route
      path="/book-tracker"
      element={<Navigate to="/book-tracker/calendar" replace />}
    />
    <Route
      path="/book-tracker/calendar"
      element={
        <ProtectedRoute>
          <Calendar />
        </ProtectedRoute>
      }
    />
    <Route
      path="/book-tracker/books"
      element={
        <ProtectedRoute>
          <Books />
        </ProtectedRoute>
      }
    />
    <Route
      path="/book-tracker/stats"
      element={
        <ProtectedRoute>
          <Stats />
        </ProtectedRoute>
      }
    />
  </>
);