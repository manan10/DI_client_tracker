import React from "react";
import { Outlet } from "react-router-dom";
import AppNavbar from "../../../shared/components/navbar/AppNavbar";
import { NavbarActionProvider } from "../../../shared/components/navbar/NavbarActionContext";

const TvRankerLayout = () => {
  return (
    <NavbarActionProvider>
      <AppNavbar appId="SHOW_RATER" />
      <Outlet />
    </NavbarActionProvider>
  );
};

export default TvRankerLayout;
