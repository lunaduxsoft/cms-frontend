import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Navigate, useLocation } from "react-router-dom";
import { routePermissions } from "../constants/permissionRouteMapping";
import { AppDispatch, RootState } from "@/store/store";
import { fetchPermissions } from "@/store/auth/authSlice";

interface PermissionBasedRouteProps {
  children: React.ReactNode;
  path: string;
  redirectTo?: string;
}

const PermissionBasedRoute: React.FC<PermissionBasedRouteProps> = ({
  children,
  path,
  redirectTo = "/unauthorized",
}) => {
  const dispatch = useDispatch<AppDispatch>();
  const permissions = useSelector((state: RootState) => state.auth.permissions);
  useEffect(() => {
    dispatch(fetchPermissions());
  }, [dispatch]);
  const location = useLocation();

  const requiredPermissions = routePermissions[path];
  if (
    !requiredPermissions ||
    (Array.isArray(requiredPermissions) && requiredPermissions.length === 0)
  ) {
    return <>{children}</>;
  }
  const hasAccess = Array.isArray(requiredPermissions)
    ? requiredPermissions.some(
        (permission) => permissions?.includes(permission) ?? false
      )
    : permissions?.includes(requiredPermissions) ?? false;

  if (!hasAccess) {
    return <Navigate to={redirectTo} state={{ from: location }} replace />;
  }

  return <>{children}</>;
};

export default PermissionBasedRoute;
