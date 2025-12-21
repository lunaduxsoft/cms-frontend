import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { usePermissions } from "../context/PermissionContext";
import { routePermissions } from "../constants/permissionRouteMapping";
import PageLoader from "@/components/ui/custom/page-loader";

interface RouteAccessCheckerProps {
  children: React.ReactElement;
}

const RouteAccessChecker: React.FC<RouteAccessCheckerProps> = ({
  children,
}) => {
  const { hasAnyPermission, loading } = usePermissions();
  const location = useLocation();
  const path = location.pathname;

  if (loading) {
    return (
      <div>
        <PageLoader />
      </div>
    );
  }

  const routePattern = Object.keys(routePermissions).find((pattern) =>
    new RegExp(`^${pattern.replace(/:\w+/g, "[^/]+")}$`).test(path)
  );

  const required = routePattern ? routePermissions[routePattern] : [];

  if (!required || typeof required === "object" || required.length === 0) {
    return children;
  }

  const userHasAccess = hasAnyPermission(
    Array.isArray(required) ? required : [required]
  );

  if (userHasAccess) {
    return children;
  }

  return <Navigate to="/unauthorized" replace />;
};

export default RouteAccessChecker;
