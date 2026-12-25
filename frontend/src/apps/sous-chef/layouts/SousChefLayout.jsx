import React, { useEffect } from "react";
import { Outlet } from "react-router-dom";
import SousChefNavbar from "../components/SousChefNavbar";
import { NavbarActionProvider } from "../../../shared/components/navbar/NavbarActionContext";
import "../styles/theme.css";

const SousChefLayout = () => {
  useEffect(() => {
    document.documentElement.classList.remove("dark");
  }, []);

  return (
    <NavbarActionProvider>
      <div className="min-h-screen bg-[#FAF9F6] text-[#1C1917]">
        <SousChefNavbar />
        <Outlet />
      </div>
    </NavbarActionProvider>
  );
};

export default SousChefLayout;
