import React, { useMemo, useState } from "react";
import { usePermissions } from "@/routes/context/PermissionContext";
import { actionPermissions } from "@/routes/constants/permissionRouteMapping";
import { productTypesColumns } from "@/components/table/columns/customisation/productTypeColumns";
import { sharedFormFields } from "@/data/fields/shared";
import PageTitle from "@/components/ui/custom/page-title";
import AlertMessage from "@/components/ui/custom/alert";
import FormModal from "@/components/forms/FormModal";
import ConfirmationModal from "@/components/ui/custom/confirmation-modal";
import { DataTable } from "@/components/table/Datatable";
import { FormRenderer } from "@/components/forms/FormRenderer";
import { useProductTypes } from "@/features/masters/product-types/hooks/useProductTypes";
import { useProductTypeForm } from "@/features/masters/product-types/hooks/useProductTypeForm";
import { ProductType } from "@/features/masters/product-types/types/product-type.types";
import { PRODUCT_TYPES_CONFIG } from "@/features/masters/product-types/constants/product-type.constants";

const ProductTypes: React.FC = () => {
  const { hasPermission } = usePermissions();
  const canWrite = hasPermission(actionPermissions.MANAGE_PRODUCT_TYPES);

  const {
    productTypes,
    isLoading,
    searchInput,
    pagination,
    setPagination,
    paginationInfo,
    handleSearchInputChange,
    toggleProductTypeStatus,
  } = useProductTypes();

  const {
    form,
    isSubmitting,
    updateRowData,
    handleSave,
    openEditModal,
    resetForm,
  } = useProductTypeForm(() => setFormModalOpen(false));

  const [formModalOpen, setFormModalOpen] = useState(false);
  const [isViewMode, setIsViewMode] = useState(false);
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [dataToToggle, setDataToToggle] = useState<ProductType | null>(null);

  const handleRequestToggleConfirmation = (data: ProductType) => {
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

  const handleOpenEditModal = (rowData: ProductType) => {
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

    const success = await toggleProductTypeStatus(dataToToggle.id);
    if (success) {
      setIsConfirmModalOpen(false);
      setDataToToggle(null);
    }
  };

  const columns = useMemo(
    () =>
      productTypesColumns({
        requestToggleConfirmation: handleRequestToggleConfirmation,
        canWrite,
      }),
    [canWrite]
  );

  return (
    <div className="flex flex-col h-full px-2 lg:max-w-[85%] mx-auto">
      <PageTitle>{PRODUCT_TYPES_CONFIG.LABELS.PAGE_TITLE}</PageTitle>

      <AlertMessage variant="primary" className="mt-2">
        {PRODUCT_TYPES_CONFIG.MESSAGES.ALERT}
      </AlertMessage>

      <div className="flex-1 flex flex-col min-h-0">
        <DataTable
          data={productTypes}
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
              addNewButtonLabel: PRODUCT_TYPES_CONFIG.LABELS.NEW_BUTTON,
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
              ? PRODUCT_TYPES_CONFIG.LABELS.VIEW_MODAL
              : updateRowData
              ? PRODUCT_TYPES_CONFIG.LABELS.UPDATE_MODAL
              : PRODUCT_TYPES_CONFIG.LABELS.NEW_MODAL
          }
          onClose={handleCloseModal}
          onSave={handleSave}
          updateMode={Boolean(updateRowData)}
          sheetModal={true}
          viewMode={isViewMode}
        >
          <FormRenderer
            fields={sharedFormFields}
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
          title={PRODUCT_TYPES_CONFIG.MESSAGES.TOGGLE_CONFIRM_TITLE}
          description={
            <>
              {PRODUCT_TYPES_CONFIG.MESSAGES.TOGGLE_CONFIRM_DESCRIPTION}{" "}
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

export default ProductTypes;
