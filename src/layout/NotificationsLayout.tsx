import React from "react";
import AppLayout from "./Layout";
import { Outlet } from "react-router-dom";

const NotificationsLayout: React.FC = () => {
  return (
    <AppLayout padded={false}>
      <Outlet />
    </AppLayout>
  );
};

export default NotificationsLayout;
