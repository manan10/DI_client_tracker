import React, { lazy } from "react";
import { Route } from "react-router-dom";
import SousChefLayout from "./layouts/SousChefLayout";

const Recipes = lazy(() => import("./pages/Recipes"));
const RecipeDetail = lazy(() => import("./pages/RecipeDetail"));
const CookMode = lazy(() => import("./pages/CookMode"));

export const renderSousChefRoutes = (ProtectedRoute) => (
  <>
    <Route
      element={
        <ProtectedRoute>
          <SousChefLayout />
        </ProtectedRoute>
      }
    >
      <Route path="/sous-chef/recipes" element={<Recipes />} />
      <Route path="/sous-chef/recipes/:id" element={<RecipeDetail />} />
    </Route>
    <Route
      path="/sous-chef/recipes/cook-mode"
      element={
        <ProtectedRoute>
          <CookMode />
        </ProtectedRoute>
      }
    />
  </>
);
