import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { getRequest } from "@/utils/api-functions";
import {
  useGetAllUsersQuery,
  useUpdateUserMutation,
} from "@/store/workspace_settings/team/usersApiSlice";
import { useGetAllRolesQuery } from "@/store/workspace_settings/team/rolesApiSlice";
import { useGetAllDepartmentGroupsQuery } from "@/store/workspace_settings/team/departmentGroupSlice";
import { User } from "@/data/interfaces/user.interface";
import { formatUserUpdatePayload } from "@/features/teams/users/utils/user.utils";
import { userUpdateFormFields } from "@/data/fields/workspace-settings/user.fields";
import { actionPermissions } from "@/routes/constants/permissionRouteMapping";
import { usePermissions } from "@/routes/context/PermissionContext";
import { updateUserSchema } from "@/features/teams/users/utils/user.validations";
import { changeEmptyToNull, sanitizeInput } from "@/utils/shared.utils";
import { toastApi } from "@/components/toast/ToastProvider";

export const useUpdateUser = () => {
  const navigate = useNavigate();
  const { hasPermission } = usePermissions();
  const { id } = useParams();

  const { data: usersResponse, isLoading: isUsersLoading } =
    useGetAllUsersQuery();
  const { data: rolesResponse, isLoading: isRolesLoading } =
    useGetAllRolesQuery();
  const {
    data: departmentGroupsResponse,
    isLoading: isDepartmentGroupLoading,
  } = useGetAllDepartmentGroupsQuery();

  const users: User[] = usersResponse?.data ?? [];
  const roles = rolesResponse?.data;
  const departmentGroups = departmentGroupsResponse?.data ?? [];

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [reportingManagers, setReportingMangers] = useState<
    { label: string; value: string }[]
  >([]);
  const [isGroupsLoading, setIsGroupsLoading] = useState(true);
  const [isStaticDropdownsLoading, setIsStaticDropdownsLoading] =
    useState(true);
  const [hasFetchedUser, setHasFetchedUser] = useState(false);

  const [updateUser] = useUpdateUserMutation();
  const canWrite = hasPermission(actionPermissions.MANAGE_USERS);
  const canRead = hasPermission(actionPermissions.VIEW_USERS);

  const {
    register,
    handleSubmit,
    control,
    reset,
    getValues,
    formState: { errors },
  } = useForm<Record<string, any>>();

  useEffect(() => {
    const fetchInitialData = async () => {
      setIsStaticDropdownsLoading(false);
      setIsGroupsLoading(false);
    };
    fetchInitialData();
  }, [canRead]);

  useEffect(() => {
    if (users && users.length > 0) {
      const filteredUsers = users.filter((u) => u.id !== id);
      setReportingMangers(
        filteredUsers.map((u) => ({
          id: u.id,
          label: `${u.first_name} ${u.last_name} (${u.email_id})`,
          value: u.id,
        }))
      );
    } else {
      setReportingMangers([]);
    }
  }, [users, id]);

  const fetchUserData = useCallback(async () => {
    if (!id) return toastApi.error("User ID is required.");
    if (!canRead && !canWrite) {
      return toastApi.error("You do not have permission to view this user.");
    }

    try {
      const res = await getRequest(`/users/${id}`);
      if (res.success) {
        const user = res.data.data;
        const sanitizedUser = {
          ...user,
          first_name: sanitizeInput(user.first_name || "", "text"),
          middle_name: sanitizeInput(user.middle_name || "", "text"),
          last_name: sanitizeInput(user.last_name || "", "text"),
          email_id: sanitizeInput(user.email_id || "", "email"),
          mobile_number: sanitizeInput(user.mobile_number || "", "number"),
          designation: sanitizeInput(user.designation || "", "text"),
          country_code: user.country_code_id || null,
          timezone: user.timezone_id || null,
          reporting_manager_id: user.reporting_manager?.id || null,
          group_ids: user.groups?.map((group: any) => group.id) || [],
          role_ids: user.roles?.map((role: any) => role.id) || [],
        };
        reset(sanitizedUser);
      } else {
        toastApi.error("Failed to fetch user data.");
      }
    } catch {
      toastApi.error("An error occurred while fetching user data.");
    }
  }, [id, reset, canWrite, canRead]);

  const isDataLoading =
    isUsersLoading ||
    isRolesLoading ||
    isGroupsLoading ||
    isStaticDropdownsLoading ||
    isDepartmentGroupLoading;

  useEffect(() => {
    if (!isDataLoading && id && !hasFetchedUser) {
      fetchUserData();
      setHasFetchedUser(true);
    }
  }, [isDataLoading, id, hasFetchedUser, fetchUserData]);

  const onSubmit = handleSubmit(async (formData) => {
    if (!formData.id) {
      toastApi.warning("User ID is required to update the user.");
      return;
    }
    if (!canWrite) {
      toastApi.warning("You do not have permission to update users.");
      return;
    }

    const parsed = updateUserSchema.safeParse(formData);
    if (!parsed.success) {
      const issue = parsed.error.issues?.[0];
      const msg = issue
        ? `Field "${issue.path.join(".")}" is invalid: ${issue.message}`
        : "Invalid input.";
      return toastApi.error(msg);
    }

    setIsSubmitting(true);
    try {
      const formattedData = changeEmptyToNull(
        formatUserUpdatePayload(parsed.data)
      );
      const response = await updateUser({
        id: formData.id,
        ...formattedData,
      }).unwrap();
      const successMessage = response?.message || "User updated successfully!";
      toastApi.success(successMessage);
      onClose();
    } catch (err) {
      let errorMessage = "Something went wrong while updating the user.";
      if (
        err &&
        typeof err === "object" &&
        "data" in err &&
        typeof err.data === "object" &&
        err.data !== null
      ) {
        errorMessage =
          (err.data as { message?: string; errors?: string[] }).message ||
          (err.data as { errors?: string[] }).errors?.[0] ||
          errorMessage;
      } else if (err instanceof Error) {
        errorMessage = err.message;
      }
      toastApi.error(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  });

  const onClose = () => {
    navigate("/workspace-settings/team/users");
  };

  const isLoading = isDataLoading || !getValues("id");

  const fields = useMemo(
    () =>
      userUpdateFormFields(
        reportingManagers,
        roles ?? [],
        departmentGroups
      ).map((field) => ({
        ...field,
        disabled: !canWrite,
      })),
    [reportingManagers, roles, departmentGroups, canWrite]
  );

  return {
    register,
    control,
    errors,
    getValues,
    onSubmit,
    isLoading,
    isSubmitting,
    fields,
    canWrite,
    onClose,
  };
};
