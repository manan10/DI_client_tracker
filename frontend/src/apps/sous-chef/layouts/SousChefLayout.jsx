import React from "react";
import { Outlet } from "react-router-dom";
import AppNavbar from "../../../shared/components/navbar/AppNavbar";
import { NavbarActionProvider } from "../../../shared/components/navbar/NavbarActionContext";
import "../styles/theme.css";

const SousChefLayout = () => {
  return (
    <NavbarActionProvider>
      <AppNavbar appId="SOUS_CHEF" />
      <Outlet />
    </NavbarActionProvider>
  );
};

export default SousChefLayout;
