import React, { lazy } from "react";
import { Route, Navigate } from "react-router-dom";

const Home = lazy(() => import("./pages/Home"));
const RiskAssessment = lazy(() => import("./pages/RiskAssessment"));
const Blogs = lazy(() => import("./pages/Blogs"));
const BlogDetail = lazy(() => import("./pages/BlogDetail"));
const Tools = lazy(() => import("./pages/Tools"));
const Services = lazy(() => import("./pages/Services"));
const AboutUs = lazy(() => import("./pages/AboutUs"));
const Consult = lazy(() => import("./pages/Consult"));
const PrivacyPolicy = lazy(() => import("./pages/PrivacyPolicy"));

export const renderPublicSiteRoutes = () => (
  <>
    <Route path="/" element={<Home />} />
    <Route path="/home" element={<Navigate to="/" replace />} />
    <Route path="/assess/:token" element={<RiskAssessment />} />
    <Route path="/blogs" element={<Blogs />} />
    <Route path="/blogs/:slug" element={<BlogDetail />} />
    <Route path="/investor-tools" element={<Tools />} />
    <Route path="/services" element={<Services />} />
    <Route path="/about-us" element={<AboutUs />} />
    <Route path="/contact" element={<Consult />} />
    <Route path="/privacy-policy" element={<PrivacyPolicy />} />
  </>
);