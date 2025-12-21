import { useState, useCallback, useRef, useMemo } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import {
  useAddRoleMutation,
  useUpdateRoleMutation,
} from "@/store/workspace_settings/team/rolesApiSlice";
import { getRequest } from "@/utils/api-functions";
import { changeEmptyToNull, handleError } from "@/utils/shared.utils";
import { formatPermissionsPayload } from "@/features/teams/roles/utils/permissionUtils";
import { usePermissions } from "@/routes/context/PermissionContext";
import { actionPermissions } from "@/routes/constants/permissionRouteMapping";
import { RolesFormData } from "../types/roles.types";
import { toastApi } from "@/components/toast/ToastProvider";

interface RoleFormData {
  name: string;
  description: string;
  selectedPermissions: Record<string, boolean>;
  constraintValues: Record<string, any[]>;
}

export const useRoleForm = (allPermissions: any[], onSuccess?: () => void) => {
  const navigate = useNavigate();
  const { hasPermission } = usePermissions();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isFetchingRole, setIsFetchingRole] = useState(false);
  const roleDataFetched = useRef<string | null>(null);

  const form = useForm<RolesFormData>();
  const { reset, formState } = form;
  const canWrite = hasPermission(actionPermissions.MANAGE_ROLES);

  const [addRole, { isLoading: isAddingRole }] = useAddRoleMutation();
  const [updateRole, { isLoading: isUpdatingRole }] = useUpdateRoleMutation();

  const permissionsByKey = useMemo(() => {
    if (!Array.isArray(allPermissions)) return new Map();
    const flatPermissions = allPermissions.flatMap((parentGroup) =>
      parentGroup.children.flatMap((childGroup: any) => childGroup.permissions)
    );
    return new Map(flatPermissions.map((p: any) => [p.key, p]));
  }, [allPermissions]);

  const resetForm = useCallback(
    (formData: any) => {
      reset(formData);
    },
    [reset]
  );

  const fetchRoleData = useCallback(
    async (roleId: string) => {
      if (roleDataFetched.current === roleId) return null;
      roleDataFetched.current = roleId;
      setIsFetchingRole(true);
      try {
        if (!allPermissions?.length) {
          toastApi.error("Permissions not loaded yet.");
          return;
        }
        const response = await getRequest(`/role/${roleId}`);
        const roleData = response.data.data;

        const selectedPermissions: { [key: string]: boolean } = {};
        const constraintValues: { [key: string]: any[] } = {};

        roleData.rolePermissions?.forEach((rp: any) => {
          const permissionKey = rp.permission.key;
          const masterPermission = permissionsByKey.get(permissionKey);
          if (masterPermission) {
            selectedPermissions[masterPermission.id] = true;
            if (
              masterPermission.is_dynamic &&
              rp.rolePermissionConstraints?.length > 0
            ) {
              const constraintIds = rp.rolePermissionConstraints.map(
                (c: any) => c.value
              );
              constraintValues[masterPermission.id] = Array.isArray(
                constraintIds
              )
                ? constraintIds
                : [];
            }
          }
        });

        const formData = {
          name: roleData.name,
          description: roleData.description || "",
          selectedPermissions,
          constraintValues,
        };

        resetForm(formData);
        return roleData;
      } catch (err) {
        toastApi.error("Failed to fetch role details.");
        throw err;
      } finally {
        setIsFetchingRole(false);
      }
    },
    [allPermissions, resetForm]
  );

  const handleSave = async (
    data: RoleFormData,
    isUpdate: boolean,
    roleId?: string
  ) => {
    if (isSubmitting) return;
    if (!canWrite) {
      toastApi.error("You do not have permission to perform this action.");
      return;
    }
    if (!data.name || data.name.trim() === "") {
      toastApi.error("Role name is required");
      return;
    }

    try {
      setIsSubmitting(true);
      if (isUpdate && roleId) {
        const { dirtyFields } = formState;
        if (Object.keys(dirtyFields).length === 0) {
          toastApi.info("No changes were made.");
          onSuccess?.();
          return;
        }
        const rawPayload: {
          name?: string;
          description?: string;
          permissions?: any[];
        } = {};
        if (dirtyFields.name) {
          rawPayload.name = data.name.trim();
        }
        if (dirtyFields.description) {
          rawPayload.description = data.description?.trim();
        }
        if (dirtyFields.selectedPermissions || dirtyFields.constraintValues) {
          rawPayload.permissions = formatPermissionsPayload(
            data,
            allPermissions
          );
        }
        const payload = changeEmptyToNull(rawPayload);
        const response = await updateRole({
          id: roleId,
          ...payload,
        }).unwrap();
        toastApi.success(response?.message || "Role updated successfully");
      } else {
        const permissions = formatPermissionsPayload(data, allPermissions);
        const rawData = {
          name: data.name?.trim(),
          description: data?.description?.trim(),
          permissions,
        };
        const formattedData = changeEmptyToNull(rawData);
        const response = await addRole(formattedData).unwrap();
        toastApi.success(response?.message || "Role added successfully");
      }

      onSuccess?.();
    } catch (err: any) {
      handleError(err);
    } finally {
      setIsSubmitting(false);
    }
  };
  const handleCloseModal = useCallback(() => {
    navigate("/workspace-settings/teams/roles");
    reset({});
    roleDataFetched.current = null;
  }, [navigate, reset]);

  const resetFormState = useCallback(() => {
    roleDataFetched.current = null;
  }, []);

  return {
    form,
    isSubmitting,
    isFetchingRole,
    isAddingRole,
    isUpdatingRole,
    fetchRoleData,
    handleSave,
    handleCloseModal,
    resetForm,
    resetFormState,
  };
};
