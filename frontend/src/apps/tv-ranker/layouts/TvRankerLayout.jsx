import React, { useEffect } from "react";
import { Outlet } from "react-router-dom";
import PlottwistNavbar from "../components/PlottwistNavbar";
import { NavbarActionProvider } from "../../../shared/components/navbar/NavbarActionContext";
import "../styles/theme.css";

const TvRankerLayout = () => {
  useEffect(() => {
    document.documentElement.classList.remove("dark");
  }, []);

  return (
    <NavbarActionProvider>
      <div className="min-h-screen bg-[#F8FAFC] text-[#020617]">
        <PlottwistNavbar />
        <Outlet />
      </div>
    </NavbarActionProvider>
  );
};

export default TvRankerLayout;
