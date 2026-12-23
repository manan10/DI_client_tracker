import React from "react";
import { Outlet } from "react-router-dom";
import BookTrackerNavbar from "../components/BookTrackerNavbar";
import { NavbarActionProvider } from "../../../shared/components/navbar/NavbarActionContext";

const BookTrackerLayout = () => {
  return (
    <NavbarActionProvider>
      <BookTrackerNavbar />
      <Outlet />
    </NavbarActionProvider>
  );
};

export default BookTrackerLayout;
