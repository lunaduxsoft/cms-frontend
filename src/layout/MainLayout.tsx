import React from "react";
import AppLayout from "./Layout";
import { Outlet } from "react-router-dom";

const MainLayout: React.FC = () => {
  return (
    <AppLayout padded>
      <Outlet />
    </AppLayout>
  );
};

export default MainLayout;
