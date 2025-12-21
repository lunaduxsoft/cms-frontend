import React from "react";
import {
  Control,
  UseFormGetValues,
  UseFormReset,
  UseFormSetValue,
} from "react-hook-form";
import { PaginationState } from "@tanstack/react-table";

export interface Role {
  id: string;
  name: string;
  description?: string;
  is_active?: boolean;
  permissions?: any;
}
export interface RolesFormData {
  name: string;
  description: string;
  selectedPermissions: Record<string, boolean>;
  constraintValues: Record<string, any[]>;
  [key: `item_check_${string}`]: boolean;
  [key: `group_check_${string}`]: boolean;
}

export interface RolesState {
  allPermissions: any[];
  permissionsMap: any[];
  isLoadingPermissions: boolean;
  isSubmitting: boolean;
  roleToToggle: Role | null;
  isConfirmModalOpen: boolean;
  selectedRole: Role | null;
  isFetchingRole: boolean;
  searchInput: string;
  pagination: PaginationState;
  activePermissionTab: string;
}

export interface PermissionTab {
  key: string;
  label: string;
  icon: React.ReactNode;
}

export type ConstraintType = "FORM_TYPE" | "GROUP";

export interface Permission {
  id: string;
  name: string;
  is_dynamic?: boolean;
  constraint_type?: ConstraintType;
}

export interface PermissionItem {
  key: string;
  title: string;
  permissions: Permission[];
}

export interface PermissionGroup {
  key: string;
  title: string;
  items: PermissionItem[];
}

export type SelectedPermissionsMap = Record<string, boolean>;

export type ConstraintValuesMap = Record<string, string[]>;

export interface PermissionGroupTabProps {
  groups: Pick<PermissionGroup, "key" | "title">[];
  activeTab: string;
  onTabChange: (key: string) => void;
}
export interface DynamicConstraintSelectorProps {
  control: Control<RolesFormData>;
  permId: string;
  constraintType?: ConstraintType;
  optionsMap: Record<string, { name: string; id: string }[]>;
  isSelectEnabled: boolean;
  canWrite: boolean;
}

export interface PermissionItemProps {
  control: Control<RolesFormData>;
  item: PermissionItem;
  selectedPermissions: SelectedPermissionsMap;
  handleItemToggle: (item: PermissionItem, isChecked: boolean) => void;
  setValue: UseFormSetValue<any>;
  canWrite: boolean;
  optionsMap: Record<string, { name: string; id: string }[]>;
}

export interface PermissionsProps {
  control: Control<RolesFormData>;
  setValue: UseFormSetValue<any>;
  getValues: UseFormGetValues<any>;
  reset: UseFormReset<any>;
  permissionsMap: PermissionGroup[];
  isVisible: boolean;
  isLoading: boolean;
}
