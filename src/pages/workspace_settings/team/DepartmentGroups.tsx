import React, { useEffect, useMemo, useState } from "react";
import { useLazyGetAllUsersQuery } from "@/store/workspace_settings/team/usersApiSlice";
import { usePermissions } from "@/routes/context/PermissionContext";
import { actionPermissions } from "@/routes/constants/permissionRouteMapping";
import { departmentGroupColumns } from "@/components/table/columns/team/departmentGroupsColumns";
import { departmentGroupFormFields } from "@/data/fields/workspace-settings/department-group";
import { FormRenderer } from "@/components/forms/FormRenderer";
import PageTitle from "@/components/ui/custom/page-title";
import PageLoader from "@/components/ui/custom/page-loader";
import AlertMessage from "@/components/ui/custom/alert";
import FormModal from "@/components/forms/FormModal";
import ConfirmationModal from "@/components/ui/custom/confirmation-modal";
import { DataTable } from "@/components/table/Datatable";
import { useDepartmentGroups } from "@/features/teams/departments/hooks/useDepartmentGroups";
import { useDepartmentGroupForm } from "@/features/teams/departments/hooks/useDepartmentGroupForm";
import { DEPARTMENT_GROUPS_CONFIG } from "@/features/teams/departments/constants/department-groups.constants";
import { DepartmentGroup } from "@/features/teams/departments/types/department-groups.types";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ExtraSmallText, SmallText } from "@/components/ui/custom/typography";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { toastApi } from "@/components/toast/ToastProvider";

const DepartmentGroups: React.FC = () => {
  const { hasPermission } = usePermissions();
  const canWrite = hasPermission(actionPermissions.MANAGE_GROUPS);

  const {
    departmentGroups,
    isLoading,
    searchInput,
    pagination,
    setPagination,
    paginationInfo,
    handleSearchInputChange,
    toggleGroupStatus,
  } = useDepartmentGroups();

  const {
    form,
    isSubmitting,
    updateRowData,
    handleSave,
    openEditModal,
    resetForm,
  } = useDepartmentGroupForm(departmentGroups, () => setFormModalOpen(false));

  const [formModalOpen, setFormModalOpen] = useState(false);
  const [isViewMode, setIsViewMode] = useState(false);
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [departmentGroupToToggle, setDepartmentGroupToToggle] =
    useState<DepartmentGroup | null>(null);

  const [
    triggerGetAllUsers,
    {
      data: allUsersResponse,
      isLoading: isLoadingAllUsers,
      error: allUsersError,
    },
  ] = useLazyGetAllUsersQuery();

  const heads = useMemo(() => {
    if (!allUsersResponse?.data) return [];
    return allUsersResponse.data.map((user) => ({
      id: user.id,
      label: `${user.email_id} (${user.first_name} ${user.last_name})`,
      value: user.id,
    }));
  }, [allUsersResponse?.data]);

  const fields = useMemo(() => departmentGroupFormFields(heads), [heads]);

  const handleOpenAddModal = () => {
    resetForm();
    setIsViewMode(false);
    triggerGetAllUsers();
    setFormModalOpen(true);
  };

  const handleOpenEditModal = async (data: DepartmentGroup) => {
    const success = await openEditModal(data?.id);
    if (success) {
      triggerGetAllUsers();
      setIsViewMode(false);
      setFormModalOpen(true);
    }
  };

  const handleCloseModal = () => {
    setFormModalOpen(false);
    resetForm();
    setIsViewMode(false);
  };

  const handleToggleStatus = async () => {
    if (!departmentGroupToToggle) return;

    const success = await toggleGroupStatus(departmentGroupToToggle.id);
    if (success) {
      setIsConfirmModalOpen(false);
      setDepartmentGroupToToggle(null);
    }
  };

  useEffect(() => {
    if (!isLoadingAllUsers && allUsersError) {
      toastApi.error(DEPARTMENT_GROUPS_CONFIG.MESSAGES.LOAD_ERROR);
    }
  }, [isLoadingAllUsers, allUsersError]);

  const handleRequestToggleConfirmation = (data: DepartmentGroup) => {
    setDepartmentGroupToToggle(data);
    setIsConfirmModalOpen(true);
  };

  const columns = useMemo(
    () =>
      departmentGroupColumns({
        requestToggleConfirmation: handleRequestToggleConfirmation,
        canWrite,
      }),
    [canWrite]
  );

  if (isLoading && departmentGroups.length === 0) return <PageLoader />;

  return (
    <div className="flex flex-col h-full px-2 lg:max-w-[85%] mx-auto">
      <PageTitle>{DEPARTMENT_GROUPS_CONFIG.LABELS.PAGE_TITLE}</PageTitle>

      <AlertMessage variant="primary" className="mt-2">
        {DEPARTMENT_GROUPS_CONFIG.MESSAGES.ALERT}
      </AlertMessage>

      <div className="flex-1 flex flex-col min-h-0">
        <DataTable
          data={departmentGroups}
          isLoading={isLoading && !formModalOpen}
          columnConfig={{
            columns,
            showColumnVisibilityToggle: false,
          }}
          paginationConfig={{
            pagination,
            onPaginationChange: setPagination,
            pageCount: paginationInfo?.totalPages ?? -1,
            totalRecords: paginationInfo?.totalRecords ?? 0,
          }}
          searchConfig={{
            searchQuery: searchInput || "",
            onSearchChange: handleSearchInputChange,
            manualFiltering: true,
          }}
          toolbarConfig={{
            filter: false,
            ...(canWrite && {
              handleAddNew: handleOpenAddModal,
              addNewButtonLabel: DEPARTMENT_GROUPS_CONFIG.LABELS.NEW_BUTTON,
            }),
          }}
          sortingConfig={{ manualSorting: false }}
          displayConfig={{
            ...(canWrite && {
              onRowClick: handleOpenEditModal,
            }),
          }}
        />
      </div>

      {formModalOpen && (
        <FormModal
          title={
            isViewMode
              ? DEPARTMENT_GROUPS_CONFIG.LABELS.VIEW_MODAL
              : updateRowData
              ? DEPARTMENT_GROUPS_CONFIG.LABELS.UPDATE_MODAL
              : DEPARTMENT_GROUPS_CONFIG.LABELS.NEW_MODAL
          }
          onClose={handleCloseModal}
          onSave={handleSave}
          updateMode={Boolean(updateRowData)}
          sheetModal={true}
          viewMode={isViewMode}
        >
          <FormRenderer
            fields={fields}
            register={form.register}
            control={form.control}
            errors={form.formState.errors}
            getValues={form.getValues}
            updateRowData={updateRowData}
            viewMode={isViewMode}
          />

          <div className="mt-4">
            {updateRowData?.users?.length ? (
              <SmallText variant="muted">
                Users Mapped to this Department
              </SmallText>
            ) : null}
            <ScrollArea className="mt-2 pb-8">
              <div className="flex flex-wrap gap-3">
                {updateRowData?.users.map((data, i) => {
                  const { first_name, middle_name, last_name } = data;
                  const userName = [first_name, middle_name, last_name]
                    .filter(Boolean)
                    .join(" ");

                  const initials =
                    (first_name?.[0] || "") + (last_name?.[0] || "");

                  return (
                    <div
                      key={i}
                      className="flex items-center space-x-2 rounded-full border px-3 pl-1.5 py-1.5 shadow-sm hover:bg-gray-50 transition"
                    >
                      <Avatar className="h-7 w-7">
                        <AvatarFallback>
                          {initials.toUpperCase()}
                        </AvatarFallback>
                      </Avatar>

                      <ExtraSmallText>{userName}</ExtraSmallText>
                    </div>
                  );
                })}
              </div>
            </ScrollArea>
          </div>
        </FormModal>
      )}

      {departmentGroupToToggle && (
        <ConfirmationModal
          open={isConfirmModalOpen}
          onOpenChange={setIsConfirmModalOpen}
          title={DEPARTMENT_GROUPS_CONFIG.MESSAGES.TOGGLE_CONFIRM_TITLE}
          description={
            <>
              {DEPARTMENT_GROUPS_CONFIG.MESSAGES.TOGGLE_CONFIRM_DESCRIPTION}{" "}
              <strong>{departmentGroupToToggle.name}</strong> as{" "}
              <strong>
                {departmentGroupToToggle.is_active ? "Inactive" : "Active"}
              </strong>
              ?
            </>
          }
          onConfirm={handleToggleStatus}
          onCancel={() => {
            setIsConfirmModalOpen(false);
            setDepartmentGroupToToggle(null);
          }}
          isConfirming={isSubmitting}
        />
      )}
    </div>
  );
};

export default DepartmentGroups;
