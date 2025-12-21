import React, {
  createContext,
  useContext,
  ReactNode,
  useState,
  useEffect,
  useCallback,
  useMemo,
} from "react";
import { shallowEqual, useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "@/store/store";
import { fetchPermissions } from "@/store/auth/authSlice";

interface PermissionContextType {
  permissions: string[];
  loading: boolean;
  hasPermission: (permission: string | string[]) => boolean;
  hasAnyPermission: (permissions: string[]) => boolean;
  hasAllPermissions: (permissions: string[]) => boolean;
}

const PermissionContext = createContext<PermissionContextType | undefined>(
  undefined
);

export const PermissionProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const dispatch = useDispatch<AppDispatch>();
  const user = useSelector((state: RootState) => state.auth.user);
  const permissionsFromState = useSelector(
    (state: RootState) => state.auth.permissions ?? [],
    shallowEqual
  );
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }

    if (user && permissionsFromState.length === 0) {
      setLoading(true);
      dispatch(fetchPermissions());
    } else if (permissionsFromState.length > 0) {
      setLoading(false);
    }
  }, [dispatch, user, permissionsFromState.length]);

  const hasPermission = useCallback(
    (permission: string | string[]): boolean => {
      if (Array.isArray(permission)) {
        return permission.some((p) => permissionsFromState.includes(p));
      }
      return permissionsFromState.includes(permission);
    },
    [permissionsFromState]
  );

  const hasAnyPermission = useCallback(
    (permissionList: string[]): boolean => {
      return permissionList.some((p) => permissionsFromState.includes(p));
    },
    [permissionsFromState]
  );

  const hasAllPermissions = useCallback(
    (permissionList: string[]): boolean => {
      return permissionList.every((p) => permissionsFromState.includes(p));
    },
    [permissionsFromState]
  );

  const value = useMemo(
    () => ({
      permissions: permissionsFromState,
      loading,
      hasPermission,
      hasAnyPermission,
      hasAllPermissions,
    }),
    [
      permissionsFromState,
      loading,
      hasPermission,
      hasAnyPermission,
      hasAllPermissions,
    ]
  );

  return (
    <PermissionContext.Provider value={value}>
      {children}
    </PermissionContext.Provider>
  );
};

export const usePermissions = (): PermissionContextType => {
  const context = useContext(PermissionContext);
  if (context === undefined) {
    throw new Error("usePermissions must be used within a PermissionProvider");
  }
  return context;
};
