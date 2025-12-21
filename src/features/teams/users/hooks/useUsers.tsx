import { useCallback, useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { useDebounce } from "use-debounce";
import { PaginationState } from "@tanstack/react-table";
import { AppDispatch } from "@/store/store";
import { useLazyGetAllDepartmentGroupsQuery } from "@/store/workspace_settings/team/departmentGroupSlice";
import {
  useGetUsersQuery,
  useAddUserMutation,
  useUpdateUserMutation,
  useResendEmailMutation,
  useToggleUserStatusMutation,
  useSendInviteMutation,
  useLazyGetAllUsersQuery,
} from "@/store/workspace_settings/team/usersApiSlice";
import { useLazyGetAllRolesQuery } from "@/store/workspace_settings/team/rolesApiSlice";
import { getRequest } from "@/utils/api-functions";
import { handleError } from "@/utils/shared.utils";
import { formatUserAddPayload } from "@/features/teams/users/utils/user.utils";
import { User } from "@/data/interfaces/user.interface";
import { usePermissions } from "@/routes/context/PermissionContext";
import { actionPermissions } from "@/routes/constants/permissionRouteMapping";
import { skipToken } from "@reduxjs/toolkit/query";
import { userSchema } from "../utils/user.validations";
import { SmallText } from "@/components/ui/custom/typography";
import { toastApi } from "@/components/toast/ToastProvider";

const DEBOUNCE_DELAY = 500;

export const useUsers = () => {
  const { hasPermission } = usePermissions();
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const form = useForm<Record<string, any>>();
  const canWrite = hasPermission(actionPermissions.MANAGE_USERS);
  const canRead = hasPermission(actionPermissions.VIEW_USERS);
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch] = useDebounce(searchInput, DEBOUNCE_DELAY);

  const [formModalOpen, setFormModalOpen] = useState(false);
  const [updateRowData, setUpdateRowData] = useState<User | null>(null);
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [userToToggle, setUserToToggle] = useState<User | null>(null);
  const [isDropdownLoading, setIsDropdownLoading] = useState(false);

  const [departmentGroups, setDepartmentGroups] = useState<any[]>([]);
  const [roles, setRoles] = useState<any[]>([]);
  const [reportingManagers, setReportingManagers] = useState<any[]>([]);
  const [staticDropdowns, setStaticDropdowns] = useState<{
    countryCodes: any[];
    timezones: any[];
  }>({
    countryCodes: [],
    timezones: [],
  });

  const {
    data: usersResponse,
    isLoading: isLoadingUsers,
    isFetching: isFetchingUsers,
    error: usersError,
    refetch: refetchUsers,
  } = useGetUsersQuery(
    canRead
      ? {
          page: pagination.pageIndex + 1,
          limit: pagination.pageSize,
          search: debouncedSearch || undefined,
        }
      : skipToken
  );

  const [triggerGetAllDepartmentGroups] = useLazyGetAllDepartmentGroupsQuery();

  const [addUser, { isLoading: isAddingUser }] = useAddUserMutation();
  const [updateUser, { isLoading: isUpdatingUser }] = useUpdateUserMutation();
  const [toggleUser] = useToggleUserStatusMutation();
  const [resendEmail] = useResendEmailMutation();
  const [sendEmail] = useSendInviteMutation();

  const [triggerGetRoles] = useLazyGetAllRolesQuery();
  const [triggerGetAllUsers] = useLazyGetAllUsersQuery();

  const users = usersResponse?.data ?? [];
  const paginationInfo = usersResponse?.pagination;

  useEffect(() => {
    if (debouncedSearch) {
      setPagination((prev) => ({ ...prev, pageIndex: 0 }));
    }
  }, [debouncedSearch]);

  const handleSave = useCallback(
    async (data: Record<string, any>) => {
      if (!canWrite) {
        return toastApi.error(
          "You do not have permission to perform this action."
        );
      }
      const parsed = userSchema.safeParse(data);
      if (!parsed.success) {
        return toastApi.error(
          parsed.error.issues?.[0]?.message ?? "Invalid input."
        );
      }
      const formattedData = formatUserAddPayload(
        parsed.data,
        updateRowData,
        "INTERNAL"
      );
      try {
        const promise = updateRowData?.id
          ? updateUser({ id: updateRowData.id, ...formattedData }).unwrap()
          : addUser(formattedData).unwrap();

        await promise;
        toastApi.success(
          `User ${updateRowData?.id ? "updated" : "added"} successfully`
        );
        setFormModalOpen(false);
      } catch (err) {
        handleError(err);
      }
    },
    [updateRowData, updateUser, addUser, canWrite]
  );

  const handleRequestToggleConfirmation = useCallback((user: User) => {
    setUserToToggle(user);
    setIsConfirmModalOpen(true);
  }, []);

  const handleConfirmToggle = useCallback(async () => {
    if (!userToToggle?.id) return;
    if (!canWrite) {
      return toastApi.error(
        "You do not have permission to perform this action."
      );
    }
    try {
      await toggleUser({ body: { ids: [userToToggle.id] } }).unwrap();
      toastApi.success("Status updated successfully");
      setIsConfirmModalOpen(false);
    } catch (err) {
      handleError(err);
    }
  }, [userToToggle, toggleUser, canWrite]);

  const handleResendEmail = useCallback(
    async (data: User) => {
      if (!canWrite) {
        return toastApi.error(
          "You do not have permission to perform this action."
        );
      }
      try {
        const response = await resendEmail({ email: data.email_id }).unwrap();
        toastApi.success(response?.message || "Email resent successfully.");
      } catch (err) {
        handleError(err);
      }
    },
    [resendEmail, canWrite]
  );

  const handleSendEmail = useCallback(
    async (data: User) => {
      if (!canWrite) {
        return toastApi.error(
          "You do not have permission to perform this action."
        );
      }
      try {
        const response = await sendEmail({ email: data.email_id }).unwrap();
        toastApi.success(response?.message || "Email resent successfully.");
      } catch (err) {
        handleError(err);
      }
    },
    [sendEmail, canWrite]
  );

  const navigateToEntityMapping = useCallback(
    (user: User) => {
      if (!canWrite) {
        return toastApi.error(
          "You do not have permission to perform this action."
        );
      }
      navigate(`/workspace-settings/team/users/entity-mapping/${user.id}`);
    },
    [navigate, canWrite]
  );

  const handleRowClick = useCallback(
    (user: User) => {
      navigate(`/workspace-settings/team/users/${user.id}`);
    },
    [navigate]
  );

  const openFormModal = useCallback(
    async (rowData: User | null = null) => {
      setUpdateRowData(rowData);
      if (rowData) form.reset(rowData);
      else form.reset({});
      setIsDropdownLoading(true);
      try {
        const promises = [
          triggerGetRoles(undefined).unwrap(),
          triggerGetAllUsers(undefined).unwrap(),
          triggerGetAllDepartmentGroups(undefined).unwrap(),
          getRequest(`/country/dropdown/list`),
          getRequest(`/timezone/dropdown/list`),
        ];

        const [
          rolesResult,
          allUsersResult,
          departmentGroupsResult,
          countriesResult,
          timezonesResult,
        ] = await Promise.all(promises);

        setRoles(rolesResult.data ?? []);
        setReportingManagers(
          (allUsersResult.data ?? []).map((u: any) => {
            const { first_name, last_name, email_id, id } = u;
            const fullName = `${first_name || ""} ${last_name || ""}`.trim();

            return {
              id: id,
              name: `${fullName} (${email_id || ""})`.trim(),
              value: id,
              label: (
                <div className="flex gap-4">
                  <div className="flex flex-col">
                    <SmallText>{fullName}</SmallText>
                    <SmallText variant="muted">{email_id}</SmallText>
                  </div>
                </div>
              ),
            };
          })
        );

        const groups = (departmentGroupsResult.data ?? []).map((c: any) => ({
          id: c.id,
          name: `${c.name}`,
          label: `${c.name}`,
          value: c.id,
        }));

        setDepartmentGroups(groups);

        setStaticDropdowns({
          countryCodes: (countriesResult.data.data ?? []).map((c: any) => ({
            id: c.id,
            name: `${c.name} (${c.country_code})`,
            label: `${c.name} (${c.country_code})`,
            value: c.id,
          })),
          timezones: (timezonesResult.data.data ?? []).map((tz: any) => ({
            id: tz.id,
            name: `(${tz.name}) ${tz.region}`,
            label: `(${tz.name}) ${tz.region}`,
            value: tz.id,
          })),
        });
        setFormModalOpen(true);
      } catch (err) {
        toastApi.error("Failed to load form data. Please try again.");
        handleError(err);
        setFormModalOpen(false);
      } finally {
        setIsDropdownLoading(false);
      }
    },
    [
      form,
      departmentGroups.length,
      dispatch,
      triggerGetRoles,
      triggerGetAllUsers,
    ]
  );

  const closeFormModal = useCallback(() => {
    setFormModalOpen(false);
    setUpdateRowData(null);
    form.reset({});
  }, [form]);

  return {
    users,
    pagination,
    paginationInfo,
    searchInput,
    formModalOpen,
    updateRowData,
    isConfirmModalOpen,
    userToToggle,
    isLoading: isLoadingUsers || isFetchingUsers,
    isSubmitting: isAddingUser || isUpdatingUser,
    isDropdownLoading,
    usersError,
    roles,
    reportingManagers,
    departmentGroups,
    staticDropdowns,
    setPagination,
    setSearchInput,
    setIsConfirmModalOpen,
    refetchUsers,
    handleSave,
    handleRowClick,
    handleConfirmToggle,
    handleRequestToggleConfirmation,
    handleResendEmail,
    handleSendEmail,
    navigateToEntityMapping,
    openFormModal,
    closeFormModal,
    form,
  };
};
