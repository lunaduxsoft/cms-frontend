import React, { ReactNode, useEffect, useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useLocation } from "react-router-dom";
import { AppDispatch, RootState } from "@/store/store";
import {
  setCaseListOrigin,
  setCollapsed,
  setOpen,
} from "@/store/sidebar/sidebarSlice";
import { fetchUser } from "@/store/auth/authSlice";
import MainAppLayout from "./MainAppLayout";

interface Props {
  children: ReactNode;
  padded?: boolean;
  showSidebar?: boolean;
  showNavbar?: boolean;
  mainClassName?: string;
  contentWrapperClassName?: string;
}

const AppLayout: React.FC<Props> = ({
  children,
  padded,
  showSidebar = true,
  showNavbar = true,
  mainClassName,
  contentWrapperClassName,
}) => {
  const dispatch = useDispatch<AppDispatch>();
  const location = useLocation();

  const isCollapsed = useSelector((s: RootState) => s.sidebar.isCollapsed);
  const isOpen = useSelector((s: RootState) => s.sidebar.isOpen);
  const user = useSelector((s: RootState) => s.auth.user);

  useEffect(() => {
    if (!user) dispatch(fetchUser());
  }, [dispatch]);

  useEffect(() => {
    const isCaseRoute =
      location.pathname.startsWith("/cases") ||
      location.pathname.startsWith("/case-management");
    if (!isCaseRoute) dispatch(setCaseListOrigin(null));
  }, [location, dispatch]);

  const handleCollapse = useCallback(
    (collapsed: boolean) => dispatch(setCollapsed(collapsed)),
    [dispatch]
  );
  const handleOpen = useCallback(
    (open: boolean) => dispatch(setOpen(open)),
    [dispatch]
  );

  return (
    <MainAppLayout
      isCollapsed={isCollapsed}
      isOpen={isOpen}
      onCollapse={handleCollapse}
      onOpen={handleOpen}
      padded={padded}
      showSidebar={showSidebar}
      showNavbar={showNavbar}
      mainClassName={mainClassName}
      contentWrapperClassName={contentWrapperClassName}
    >
      {children}
    </MainAppLayout>
  );
};

export default AppLayout;
