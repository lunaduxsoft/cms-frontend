import React, { useEffect, useMemo, useState } from "react";
import { usePermissions } from "@/routes/context/PermissionContext";
import { actionPermissions } from "@/routes/constants/permissionRouteMapping";
import PageTitle from "@/components/ui/custom/page-title";
import AlertMessage from "@/components/ui/custom/alert";
import FormModal from "@/components/forms/FormModal";
import ConfirmationModal from "@/components/ui/custom/confirmation-modal";
import { DataTable } from "@/components/table/Datatable";
import { FormRenderer } from "@/components/forms/FormRenderer";
import { useTaskListConfigForm } from "@/features/task-list/hooks/useTaskListConfigForm";
import { TaskListConfig } from "@/store/workspace_settings/modules/taskListModuleApiSlice";
import { TASK_LIST_CONFIG_CONSTANTS } from "@/features/task-list/constants/tasklist-config.constants";
import { useTaskListConfig } from "@/features/task-list/hooks/useTaskListConfiguration";
import { taskListConfigFormFields } from "@/data/fields/workspace-settings/taskListConfigFormFields";
import { useTaskListFormTypes } from "@/features/task-list/hooks/useTaskListFormTypes";
import { useWatch } from "react-hook-form";
import { taskListConfigColumns } from "@/components/table/columns/modules/taskListConfigColumns";

const TaskListConfigPage: React.FC = () => {
  const { hasPermission } = usePermissions();
  const canWrite = hasPermission(actionPermissions.MANAGE_TASK_LIST);

  const {
    taskListConfigs,
    isLoading,
    searchInput,
    pagination,
    setPagination,
    paginationInfo,
    handleSearchInputChange,
    toggleTaskListConfigStatus,
  } = useTaskListConfig();

  const { formTypes, formNames, groups, handleFormTypeChange } =
    useTaskListFormTypes();

  const {
    form,
    isSubmitting,
    updateRowData,
    handleSave,
    openEditModal,
    resetForm,
  } = useTaskListConfigForm(() => setFormModalOpen(false));
  const watchedFormTypeId = useWatch({
    control: form.control,
    name: "form_type_id",
  });

  useEffect(() => {
    if (watchedFormTypeId) {
      handleFormTypeChange(watchedFormTypeId);
    } else {
    }
  }, [watchedFormTypeId, handleFormTypeChange]);

  const [formModalOpen, setFormModalOpen] = useState(false);
  const [isViewMode, setIsViewMode] = useState(false);
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [dataToToggle, setDataToToggle] = useState<TaskListConfig | null>(null);

  const handleRequestToggleConfirmation = (data: TaskListConfig) => {
    setDataToToggle(data);
    setIsConfirmModalOpen(true);
  };

  const pageCount = paginationInfo?.totalPages ?? -1;
  const totalRecords = paginationInfo?.totalRecords ?? 0;

  const handleOpenAddModal = () => {
    resetForm();
    setIsViewMode(false);
    setFormModalOpen(true);
  };

  const handleOpenEditModal = (rowData: TaskListConfig) => {
    openEditModal(rowData);
    setIsViewMode(false);
    setFormModalOpen(true);
  };

  const handleCloseModal = () => {
    setFormModalOpen(false);
    resetForm();
    setIsViewMode(false);
  };

  const handleToggleStatus = async () => {
    if (!dataToToggle) return;

    const success = await toggleTaskListConfigStatus(dataToToggle.id);
    if (success) {
      setIsConfirmModalOpen(false);
      setDataToToggle(null);
    }
  };

  const columns = useMemo(
    () =>
      taskListConfigColumns({
        requestToggleConfirmation: handleRequestToggleConfirmation,
        canWrite,
      }),
    [canWrite]
  );

  return (
    <div className="flex flex-col h-full px-2 lg:max-w-[85%] mx-auto">
      <PageTitle>{TASK_LIST_CONFIG_CONSTANTS.LABELS.PAGE_TITLE}</PageTitle>

      <AlertMessage variant="primary" className="mt-2">
        {TASK_LIST_CONFIG_CONSTANTS.MESSAGES.ALERT}
      </AlertMessage>

      <div className="flex-1 flex flex-col min-h-0">
        <DataTable
          data={taskListConfigs}
          isLoading={isLoading && !formModalOpen}
          columnConfig={{
            columns,
            showColumnVisibilityToggle: false,
          }}
          paginationConfig={{
            pagination,
            onPaginationChange: setPagination,
            pageCount,
            totalRecords,
          }}
          searchConfig={{
            searchQuery: searchInput || "",
            onSearchChange: handleSearchInputChange,
            manualFiltering: true,
          }}
          toolbarConfig={{
            ...(canWrite && {
              handleAddNew: handleOpenAddModal,
              addNewButtonLabel: TASK_LIST_CONFIG_CONSTANTS.LABELS.NEW_BUTTON,
            }),
          }}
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
              ? TASK_LIST_CONFIG_CONSTANTS.LABELS.VIEW_MODAL
              : updateRowData
              ? TASK_LIST_CONFIG_CONSTANTS.LABELS.UPDATE_MODAL
              : TASK_LIST_CONFIG_CONSTANTS.LABELS.NEW_MODAL
          }
          onClose={handleCloseModal}
          onSave={handleSave}
          updateMode={Boolean(updateRowData)}
          sheetModal={true}
          viewMode={isViewMode}
        >
          <FormRenderer
            fields={taskListConfigFormFields(formTypes, formNames, groups)}
            register={form.register}
            control={form.control}
            errors={form.formState.errors}
            getValues={form.getValues}
            updateRowData={updateRowData}
            viewMode={isViewMode}
          />
        </FormModal>
      )}

      {dataToToggle && (
        <ConfirmationModal
          open={isConfirmModalOpen}
          onOpenChange={setIsConfirmModalOpen}
          title={TASK_LIST_CONFIG_CONSTANTS.MESSAGES.TOGGLE_CONFIRM_TITLE}
          description={
            <>
              {TASK_LIST_CONFIG_CONSTANTS.MESSAGES.TOGGLE_CONFIRM_DESCRIPTION}{" "}
              <strong>{dataToToggle.name}</strong> as{" "}
              <strong>{dataToToggle.is_active ? "Inactive" : "Active"}</strong>?
            </>
          }
          onConfirm={handleToggleStatus}
          onCancel={() => {
            setIsConfirmModalOpen(false);
            setDataToToggle(null);
          }}
          isConfirming={isSubmitting}
        />
      )}
    </div>
  );
};

export default TaskListConfigPage;
