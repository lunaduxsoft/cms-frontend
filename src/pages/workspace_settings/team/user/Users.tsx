import { useMemo } from "react";
import { userColumns } from "@/components/table/columns/team/userColumns";
import PageTitle from "@/components/ui/custom/page-title";
import AlertMessage from "@/components/ui/custom/alert";
import { DataTable } from "@/components/table/Datatable";
import ConfirmationModal from "@/components/ui/custom/confirmation-modal";
import { useUsers } from "@/features/teams/users/hooks/useUsers";
import { UserForm } from "@/features/teams/users/components/UserForm";
import { ErrorState } from "@/components/ui/custom/error-state";
import { usePermissions } from "@/routes/context/PermissionContext";
import { actionPermissions } from "@/routes/constants/permissionRouteMapping";

const UsersPage = () => {
  const { hasPermission } = usePermissions();
  const canWrite = hasPermission(actionPermissions.MANAGE_USERS);
  const {
    users,
    pagination,
    paginationInfo,
    searchInput,
    isLoading,
    isSubmitting,
    isDropdownLoading,
    usersError,
    formModalOpen,
    updateRowData,
    isConfirmModalOpen,
    userToToggle,
    roles,
    reportingManagers,
    departmentGroups,
    staticDropdowns,
    setPagination,
    setSearchInput,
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
    setIsConfirmModalOpen,
    form,
  } = useUsers();

  const columns = useMemo(
    () =>
      userColumns({
        requestToggleConfirmation: handleRequestToggleConfirmation,
        resendEmail: handleResendEmail,
        sendEmail: handleSendEmail,
        handleEntityMapping: navigateToEntityMapping,
        canWrite: canWrite,
      }),
    [
      handleRequestToggleConfirmation,
      handleResendEmail,
      handleSendEmail,
      navigateToEntityMapping,
      canWrite,
    ]
  );

  if (usersError) {
    return (
      <ErrorState
        title="Unable to fetch users"
        description="Something went wrong while fetching user data."
        onRetry={() => refetchUsers()}
      />
    );
  }

  return (
    <div className="flex flex-col h-full px-2 lg:max-w-[85%] mx-auto">
      <PageTitle>Users</PageTitle>
      <AlertMessage variant="primary" className="mt-2">
        Manage and oversee all users, their roles, statuses, and access
        settings.
      </AlertMessage>

      <div className="flex-1 flex flex-col min-h-0">
        <DataTable
          data={users}
          isLoading={isLoading}
          columnConfig={{ columns, showColumnVisibilityToggle: false }}
          paginationConfig={{
            pagination,
            onPaginationChange: setPagination,
            pageCount: paginationInfo?.totalPages ?? -1,
            totalRecords: paginationInfo?.totalRecords ?? 0,
          }}
          searchConfig={{
            searchQuery: searchInput,
            onSearchChange: setSearchInput,
            manualFiltering: true,
          }}
          toolbarConfig={{
            addNewButtonLabel: "New User",
            filter: false,
            ...(canWrite && {
              handleAddNew: () => openFormModal(),
            }),
          }}
          sortingConfig={{ manualSorting: false }}
          displayConfig={{
            onRowClick: handleRowClick,
          }}
        />
      </div>

      <UserForm
        isOpen={formModalOpen}
        onClose={closeFormModal}
        onSubmit={handleSave}
        form={form}
        updateRowData={updateRowData}
        isSubmitting={isSubmitting}
        isDropdownLoading={isDropdownLoading}
        roles={roles}
        countryCodes={staticDropdowns.countryCodes}
        reportingManagers={reportingManagers}
        departmentGroups={departmentGroups}
        timezones={staticDropdowns.timezones}
      />

      {userToToggle && (
        <ConfirmationModal
          open={isConfirmModalOpen}
          onOpenChange={setIsConfirmModalOpen}
          title="Confirm Status Change"
          description={`Are you sure you want to mark user "${
            userToToggle.email_id
          }" as ${userToToggle.is_active ? "Inactive" : "Active"}?`}
          onConfirm={handleConfirmToggle}
          onCancel={() => setIsConfirmModalOpen(false)}
          isConfirming={isSubmitting}
        />
      )}
    </div>
  );
};

export default UsersPage;
