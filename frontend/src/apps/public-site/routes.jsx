import React, { lazy } from "react";
import { Route, Navigate } from "react-router-dom";

const PublicHome = lazy(() => import("./pages/PublicHome"));
const PublicRiskAssessment = lazy(() => import("./pages/PublicRiskAssessment"));
const PublicBlogs = lazy(() => import("./pages/PublicBlogs"));
const PublicBlogDetail = lazy(() => import("./pages/PublicBlogDetail"));
const PublicTools = lazy(() => import("./pages/PublicTools"));
const AboutUs = lazy(() => import("./pages/AboutUs"));
const PublicConsult = lazy(() => import("./pages/PublicConsult"));

export const renderPublicSiteRoutes = () => (
  <>
    <Route path="/" element={<PublicHome />} />
    <Route path="/home" element={<Navigate to="/" replace />} />
    <Route path="/assess/:token" element={<PublicRiskAssessment />} />
    <Route path="/blogs" element={<PublicBlogs />} />
    <Route path="/blogs/:slug" element={<PublicBlogDetail />} />
    <Route path="/investor-tools" element={<PublicTools />} />
    <Route path="/about-us" element={<AboutUs />} />
    <Route path="/contact" element={<PublicConsult />} />
  </>
);
