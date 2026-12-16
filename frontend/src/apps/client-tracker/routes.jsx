import React, { lazy } from "react";
import { Route } from "react-router-dom";
import ClientTrackerLayout from "./layouts/ClientTrackerLayout";

const Home = lazy(() => import("./pages/Home"));
const ClientDirectory = lazy(() => import("./pages/ClientDirectory"));
const ClientSettings = lazy(() => import("./pages/ClientSettings"));
const Accounts = lazy(() => import("./pages/Accounts"));
const ClientDetail = lazy(() => import("./pages/ClientDetail"));
const Operations = lazy(() => import("./pages/Operations"));
const Tools = lazy(() => import("./pages/Tools"));
const MaintenanceView = lazy(() => import("./pages/MaintenanceView"));
const TallyDebtorTest = lazy(() => import("./pages/TallyDebtorTest"));
const TallyTest = lazy(() => import("./pages/TallyTest"));

export const renderClientTrackerRoutes = (ProtectedRoute) => (
  <>
    <Route element={<ClientTrackerLayout />}>
      <Route path="/tally-test" element={<TallyTest />} />
    </Route>
    <Route
      element={
        <ProtectedRoute>
          <ClientTrackerLayout />
        </ProtectedRoute>
      }
    >
      <Route path="/dashboard" element={<Home />} />
      <Route path="/directory" element={<ClientDirectory />} />
      <Route path="/client/:id" element={<ClientDetail />} />
      <Route path="/tasks" element={<Operations />} />
      <Route path="/tools" element={<Tools />} />
      <Route path="/accounts" element={<Accounts />} />
      <Route path="/client/settings" element={<ClientSettings />} />
      <Route path="/documents" element={<MaintenanceView />} />
      <Route path="/tally-debtor-test" element={<TallyDebtorTest />} />
    </Route>
  </>
);
