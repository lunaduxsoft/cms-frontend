import React, { useState, useMemo, useEffect } from "react";
import { FaUserShield } from "react-icons/fa";
import { useNavigate, useParams } from "react-router-dom";
import { usePermissions } from "@/routes/context/PermissionContext";
import { actionPermissions } from "@/routes/constants/permissionRouteMapping";
import { roleFormFields } from "@/utils/formFields";
import { rolesColumns } from "@/components/table/columns/team/rolesColumns";
import PageTitle from "@/components/ui/custom/page-title";
import PageLoader from "@/components/ui/custom/page-loader";
import AlertMessage from "@/components/ui/custom/alert";
import AlertWarning from "@/components/ui/custom/alert";
import FormModal from "@/components/forms/FormModal";
import ConfirmationModal from "@/components/ui/custom/confirmation-modal";
import TabButton from "@/components/ui/custom/tab-button";
import { DataTable } from "@/components/table/Datatable";
import { FormRenderer } from "@/components/forms/FormRenderer";
import { ROLES_CONFIG } from "@/features/teams/roles/constants/roles.constants";
import { useRoles } from "@/features/teams/roles/hooks/useRoles";
import { usePermissionsData } from "@/features/teams/roles/hooks/usePermissionsData";
import { useRoleForm } from "@/features/teams/roles/hooks/useRoleForm";
import Permissions from "@/features/teams/roles/components/PermissionsTab";
import { Role } from "@/features/teams/roles/types/roles.types";

const permissionsTab = [
  {
    key: ROLES_CONFIG.TABS.PERMISSIONS.key,
    label: ROLES_CONFIG.TABS.PERMISSIONS.label,
    icon: <FaUserShield className="w-4 h-4 mr-1" />,
  },
];

const Roles: React.FC = () => {
  const navigate = useNavigate();
  const { hasPermission } = usePermissions();
  const { action, roleId } = useParams<{ action: string; roleId: string }>();
  const canWrite = hasPermission(actionPermissions.MANAGE_ROLES);

  const {
    roles,
    isLoadingRoles,
    searchInput,
    pagination,
    setPagination,
    pageCount,
    totalRecords,
    handleSearchInputChange,
    toggleRoleStatus,
    refetch,
  } = useRoles();

  const {
    allPermissions,
    permissionsMap,
    isLoadingPermissions,
    isInitialLoading,
  } = usePermissionsData();

  const {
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
  } = useRoleForm(allPermissions, () => {
    refetch();
    handleCloseModal();
  });

  const [roleToToggle, setRoleToToggle] = useState<Role | null>(null);
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [activePermissionTab, setActivePermissionTab] = useState(
    permissionsTab[0].key
  );

  useEffect(() => {
    if ((action === "update" || action === "view") && roleId) {
      fetchRoleData(roleId)
        .then(setSelectedRole)
        .catch(() => handleCloseModal());
    } else if (action === "add") {
      setSelectedRole(null);
      resetForm({
        name: "",
        description: "",
        selectedPermissions: {},
        constraintValues: {},
      });
    }
  }, [
    action,
    roleId,
    isInitialLoading,
    fetchRoleData,
    handleCloseModal,
    resetForm,
  ]);

  useEffect(() => {
    return () => resetFormState();
  }, [action, roleId, resetFormState]);

  const handleAddNew = () => navigate("add");
  const handleRowClick = (rowData: Role) => navigate(`update/${rowData.id}`);

  const onSubmit = (data: {
    name: string;
    description: string;
    selectedPermissions: Record<string, boolean>;
    constraintValues: Record<string, any>;
  }) => {
    handleSave(data, action === "update", roleId);
  };

  const handleToggleStatus = async () => {
    if (!roleToToggle) return;

    const success = await toggleRoleStatus(roleToToggle.id);
    if (success) {
      setIsConfirmModalOpen(false);
      setRoleToToggle(null);
    }
  };

  const handleRequestToggleConfirmation = (role: Role) => {
    setRoleToToggle(role);
    setIsConfirmModalOpen(true);
  };

  const columns = useMemo(
    () =>
      rolesColumns({
        requestToggleConfirmation: handleRequestToggleConfirmation,
        canWrite,
      }),
    [canWrite]
  );

  const fields = useMemo(
    () =>
      roleFormFields.map((field) => ({
        ...field,
        disabled: !canWrite,
      })),
    [canWrite]
  );

  const isViewMode = action === "view";
  const isModalOpen = Boolean(action);
  const isLoadingData = isLoadingRoles && !roles.length;

  if (isLoadingData) {
    return <PageLoader />;
  }

  return (
    <div className="flex flex-col h-full px-2 lg:max-w-[85%] mx-auto">
      <PageTitle>{ROLES_CONFIG.LABELS.PAGE_TITLE}</PageTitle>

      <AlertMessage variant="primary" className="mt-2">
        {ROLES_CONFIG.MESSAGES.ALERT}
      </AlertMessage>

      <div className="flex-1 flex flex-col min-h-0">
        <DataTable
          data={roles}
          isLoading={isLoadingRoles}
          columnConfig={{ columns, showColumnVisibilityToggle: false }}
          paginationConfig={{
            pagination,
            onPaginationChange: setPagination,
            pageCount,
            totalRecords,
          }}
          searchConfig={{
            searchQuery: searchInput,
            onSearchChange: handleSearchInputChange,
            manualFiltering: true,
          }}
          toolbarConfig={{
            ...(canWrite && {
              handleAddNew,
              addNewButtonLabel: ROLES_CONFIG.LABELS.NEW_BUTTON,
            }),
          }}
          sortingConfig={{ manualSorting: false }}
          displayConfig={{
            onRowClick: handleRowClick,
          }}
        />
      </div>

      {isModalOpen && (
        <FormModal
          title={
            isViewMode
              ? ROLES_CONFIG.LABELS.VIEW_MODAL
              : action === "update"
              ? ROLES_CONFIG.LABELS.UPDATE_MODAL
              : ROLES_CONFIG.LABELS.NEW_MODAL
          }
          onClose={handleCloseModal}
          onSave={form.handleSubmit(onSubmit)}
          updateMode={action === "update"}
          sheetModal={false}
          viewMode={!canWrite}
          isSubmitting={isAddingRole || isUpdatingRole || isSubmitting}
        >
          {isFetchingRole ? (
            <PageLoader />
          ) : (
            <div className="space-y-2">
              <h1 className="text-3xl font-semibold">
                {isViewMode
                  ? ROLES_CONFIG.LABELS.VIEW_MODAL
                  : action === "update"
                  ? ROLES_CONFIG.LABELS.UPDATE_MODAL
                  : ROLES_CONFIG.LABELS.NEW_MODAL}
              </h1>

              <AlertWarning variant="primary" className="mb-4">
                {ROLES_CONFIG.MESSAGES.PERMISSIONS_ALERT}
              </AlertWarning>

              <form onSubmit={form.handleSubmit(onSubmit)}>
                <FormRenderer
                  fields={fields}
                  register={form.register}
                  control={form.control}
                  errors={form.formState.errors}
                  getValues={form.getValues}
                  updateRowData={selectedRole}
                  viewMode={isViewMode}
                />

                <div className="flex gap-2 mt-6 border-b">
                  {permissionsTab.map((tab) => (
                    <TabButton
                      key={tab.key}
                      label={tab.label}
                      icon={tab.icon}
                      isActive={activePermissionTab === tab.key}
                      onClick={() => setActivePermissionTab(tab.key)}
                    />
                  ))}
                </div>

                <div className="mt-6">
                  <Permissions
                    control={form.control}
                    setValue={form.setValue}
                    getValues={form.getValues}
                    reset={form.reset}
                    permissionsMap={permissionsMap}
                    isVisible={activePermissionTab === "fraud"}
                    isLoading={isLoadingPermissions}
                  />
                </div>
              </form>
            </div>
          )}
        </FormModal>
      )}

      {roleToToggle && (
        <ConfirmationModal
          open={isConfirmModalOpen}
          onOpenChange={setIsConfirmModalOpen}
          title={ROLES_CONFIG.MESSAGES.TOGGLE_CONFIRM_TITLE}
          description={
            <>
              {ROLES_CONFIG.MESSAGES.TOGGLE_CONFIRM_DESCRIPTION}{" "}
              <strong>{roleToToggle.name}</strong> as{" "}
              <strong>{roleToToggle.is_active ? "Inactive" : "Active"}</strong>?
            </>
          }
          onConfirm={handleToggleStatus}
          onCancel={() => {
            setIsConfirmModalOpen(false);
            setRoleToToggle(null);
          }}
          isConfirming={isSubmitting}
        />
      )}
    </div>
  );
};

export default Roles;
