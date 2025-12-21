import React, { useMemo, useState } from "react";
import { usePermissions } from "@/routes/context/PermissionContext";
import { actionPermissions } from "@/routes/constants/permissionRouteMapping";
import { formsColumns } from "@/components/table/columns/form-fields/formsColumns";
import PageTitle from "@/components/ui/custom/page-title";
import AlertMessage from "@/components/ui/custom/alert";
import FormModal from "@/components/forms/FormModal";
import ConfirmationModal from "@/components/ui/custom/confirmation-modal";
import { DataTable } from "@/components/table/Datatable";
import { FormRenderer } from "@/components/forms/FormRenderer";
import { useForms } from "@/features/masters/forms/hooks/useForms";
import { useFormManagement } from "@/features/masters/forms/hooks/useFormManagement";
import { FormItem } from "@/features/masters/forms/types/forms.types";
import { FORMS_CONFIG } from "@/features/masters/forms/constants/forms.constants";
import {
  formsFields,
  formsUpdateFields,
} from "@/data/fields/form-fields/forms";
import TabButton from "@/components/ui/custom/tab-button";
import { tabs } from "../masterlist/FormType";

const Forms: React.FC = () => {
  const { hasPermission } = usePermissions();
  const canWrite = hasPermission(actionPermissions.MANAGE_FORMS_AND_FIELDS);

  const {
    forms,
    isLoading,
    searchInput,
    pagination,
    setPagination,
    paginationInfo,
    activeTab,
    setActiveTab,
    handleSearchInputChange,
    toggleFormStatus,
  } = useForms();

  const {
    form,
    formTypes,
    isSubmitting,
    updateRowData,
    fetchFormTypes,
    handleSave,
    openEditModal,
    resetForm,
    handleNavigateToDetails,
  } = useFormManagement(activeTab, () => setFormModalOpen(false));

  const [formModalOpen, setFormModalOpen] = useState(false);
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [rowToToggle, setRowToToggle] = useState<FormItem | null>(null);

  const pageCount = paginationInfo?.totalPages ?? -1;
  const totalRecords = paginationInfo?.totalRecords ?? 0;

  const handleOpenAddModal = () => {
    resetForm();
    fetchFormTypes();
    setFormModalOpen(true);
  };

  const handleCloseModal = () => {
    setFormModalOpen(false);
    resetForm();
  };

  const handleToggleStatus = async () => {
    if (!rowToToggle) return;

    const success = await toggleFormStatus(rowToToggle.id);
    if (success) {
      setIsConfirmModalOpen(false);
      setRowToToggle(null);
    }
  };

  const handleRequestToggleConfirmation = (data: FormItem) => {
    setRowToToggle(data);
    setIsConfirmModalOpen(true);
  };

  const columns = useMemo(
    () =>
      formsColumns({
        handleUpdate: async (rowData: FormItem) => {
          const success = await openEditModal(rowData);
          if (success) {
            await fetchFormTypes();
            setFormModalOpen(true);
          }
        },
        requestToggleConfirmation: handleRequestToggleConfirmation,
        canWrite,
      }),
    [openEditModal, canWrite, fetchFormTypes]
  );

  const ProductTypeTabs = () => {
    return (
      <div className="flex gap-3">
        {tabs.map((tab) => (
          <TabButton
            key={tab.id}
            label={tab.label}
            icon={<tab.icon size={16} />}
            isActive={activeTab === tab.key}
            onClick={() => setActiveTab(tab.key)}
          />
        ))}
      </div>
    );
  };

  return (
    <div className="flex flex-col h-full px-2 lg:max-w-[85%] mx-auto">
      <PageTitle>{FORMS_CONFIG.LABELS.PAGE_TITLE}</PageTitle>

      <AlertMessage variant="primary" className="mt-2">
        {FORMS_CONFIG.MESSAGES.ALERT}
      </AlertMessage>

      <div className="flex-1 flex flex-col min-h-0">
        <DataTable
          data={forms}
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
            navContent: <ProductTypeTabs />,
            ...(canWrite && {
              handleAddNew: handleOpenAddModal,
              addNewButtonLabel: FORMS_CONFIG.LABELS.NEW_BUTTON,
            }),
          }}
          displayConfig={{
            onRowClick: handleNavigateToDetails,
            topBarClass: "p-0",
            noDataConfig: {
              title: "No Forms Found",
              description:
                "There are no forms available. Please add a new form to get started.",
            },
          }}
        />
      </div>

      {formModalOpen && (
        <FormModal
          title={
            updateRowData
              ? FORMS_CONFIG.LABELS.UPDATE_MODAL
              : FORMS_CONFIG.LABELS.NEW_MODAL
          }
          onClose={handleCloseModal}
          onSave={handleSave}
          updateMode={Boolean(updateRowData)}
          sheetModal={true}
        >
          <FormRenderer
            fields={
              updateRowData
                ? formsUpdateFields(formTypes)
                : formsFields(formTypes)
            }
            register={form.register}
            control={form.control}
            errors={form.formState.errors}
            getValues={form.getValues}
            viewMode={false}
          />
        </FormModal>
      )}

      {rowToToggle && (
        <ConfirmationModal
          open={isConfirmModalOpen}
          onOpenChange={setIsConfirmModalOpen}
          title={FORMS_CONFIG.MESSAGES.TOGGLE_CONFIRM_TITLE}
          description={
            <>
              {FORMS_CONFIG.MESSAGES.TOGGLE_CONFIRM_DESCRIPTION}{" "}
              <strong>{rowToToggle.name}</strong> as{" "}
              <strong>{rowToToggle.is_active ? "Inactive" : "Active"}</strong>?
            </>
          }
          onConfirm={handleToggleStatus}
          onCancel={() => {
            setIsConfirmModalOpen(false);
            setRowToToggle(null);
          }}
          isConfirming={isSubmitting}
        />
      )}
    </div>
  );
};

export default Forms;
