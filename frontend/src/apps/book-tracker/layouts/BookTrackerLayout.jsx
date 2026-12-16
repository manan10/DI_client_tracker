import React from "react";
import { Outlet } from "react-router-dom";
import AppNavbar from "../../../shared/components/navbar/AppNavbar";
import { NavbarActionProvider } from "../../../shared/components/navbar/NavbarActionContext";

const BookTrackerLayout = () => {
  return (
    <NavbarActionProvider>
      <AppNavbar appId="BOOK_TRACKER" />
      <Outlet />
    </NavbarActionProvider>
  );
};

export default BookTrackerLayout;
