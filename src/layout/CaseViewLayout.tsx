import React from "react";
import AppLayout from "./Layout";
import { Outlet, useLocation } from "react-router-dom";
import { AnimatePresence } from "framer-motion";

const CaseViewLayout: React.FC = () => {
  const location = useLocation();

  return (
    <AppLayout padded={false} showSidebar={false} showNavbar={false}>
      <AnimatePresence mode="wait">
        <Outlet key={location.pathname} />
      </AnimatePresence>
    </AppLayout>
  );
};

export default CaseViewLayout;
