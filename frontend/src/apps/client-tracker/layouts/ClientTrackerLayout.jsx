import React from "react";
import { Outlet } from "react-router-dom";
import AppNavbar from "../../../shared/components/navbar/AppNavbar";
import { NavbarActionProvider } from "../../../shared/components/navbar/NavbarActionContext";

const ClientTrackerLayout = () => {
  return (
    <NavbarActionProvider>
      <AppNavbar appId="CLIENT_TRACKER" />
      <Outlet />
    </NavbarActionProvider>
  );
};

export default ClientTrackerLayout;
