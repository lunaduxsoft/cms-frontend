import React, { useMemo, useState } from "react";
import PageTitle from "@/components/ui/custom/page-title";
import AlertMessage from "@/components/ui/custom/alert";
import FormModal from "@/components/forms/FormModal";
import { DataTable } from "@/components/table/Datatable";
import { FormRenderer } from "@/components/forms/FormRenderer";
import { ProductType } from "@/features/masters/product-types/types/product-type.types";
import { useTrainingMaterials } from "@/features/help-support/training-materials/hooks/useTrainingMaterials";
import { useTrainingMaterialsForms } from "@/features/help-support/training-materials/hooks/useTrainingMaterialsForms";
import { TRAINING_MATERIALS_CONFIG } from "@/data/constants/help-support.constants";
import { trainingMaterialFormFields } from "@/data/fields/workspace-settings/training.fields";
import { Label } from "@/components/ui/label";
import { trainingMaterialsColumns } from "@/components/table/columns/help-support/trainingMaterialsColumns";
import { handleDocumentDownload } from "@/utils/documents.utils";
import { DocumentItem } from "@/components/ui/document-item";

const TrainingMaterials: React.FC = () => {
  const canWrite = true;

  const {
    trainingMaterials,
    isLoading,
    searchInput,
    pagination,
    setPagination,
    paginationInfo,
    handleSearchInputChange,
  } = useTrainingMaterials();

  const {
    form,
    updateRowData,
    setUploadedFiles,
    handleSave,
    openEditModal,
    resetForm,
    handleDeleteDocument,
  } = useTrainingMaterialsForms(() => setFormModalOpen(false));

  const [formModalOpen, setFormModalOpen] = useState(false);
  const [isViewMode, setIsViewMode] = useState(false);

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

  const columns = useMemo(() => trainingMaterialsColumns(), [canWrite]);

  return (
    <div className="flex flex-col h-full px-2 lg:max-w-[85%] mx-auto">
      <PageTitle>{TRAINING_MATERIALS_CONFIG.LABELS.PAGE_TITLE}</PageTitle>

      <AlertMessage variant="primary" className="mt-2">
        {TRAINING_MATERIALS_CONFIG.MESSAGES.ALERT}
      </AlertMessage>

      <div className="flex-1 flex flex-col min-h-0">
        <DataTable
          data={trainingMaterials}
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
              addNewButtonLabel: TRAINING_MATERIALS_CONFIG.LABELS.NEW_BUTTON,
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
              ? TRAINING_MATERIALS_CONFIG.LABELS.VIEW_MODAL
              : updateRowData
              ? TRAINING_MATERIALS_CONFIG.LABELS.UPDATE_MODAL
              : TRAINING_MATERIALS_CONFIG.LABELS.NEW_MODAL
          }
          onClose={handleCloseModal}
          onSave={handleSave}
          updateMode={Boolean(updateRowData)}
          sheetModal={true}
          viewMode={isViewMode}
        >
          <FormRenderer
            fields={trainingMaterialFormFields}
            register={form.register}
            control={form.control}
            errors={form.formState.errors}
            getValues={form.getValues}
            updateRowData={updateRowData}
            viewMode={isViewMode}
          />
          <div className="mt-4">
            <Label className="mb-1 block">Attachments</Label>
            <div className="border rounded-lg p-1 transition-colors">
              <input
                type="file"
                multiple
                className="w-full text-sm text-gray-500 file:mr-2 file:py-2 file:px-4 file:text-xs file:rounded-md file:border-0 file:text-sm file:bg-primary file:text-white hover:file:bg-primary/90"
                onChange={(e) => {
                  const files = Array.from(e.target.files || []);
                  setUploadedFiles({ attachments: files });
                }}
              />
            </div>
            {updateRowData?.training_documents?.length > 0 && (
              <div className="mt-4">
                <div className="flex flex-wrap gap-2 mt-2">
                  {updateRowData.training_documents.map((file: any) => (
                    <DocumentItem
                      file={file}
                      truncateLength={40}
                      onDownload={() =>
                        handleDocumentDownload(
                          file.key,
                          file.filename,
                          file.mimetype
                        )
                      }
                      onDelete={() => handleDeleteDocument(file.id)}
                      canDelete={true}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        </FormModal>
      )}
    </div>
  );
};

export default TrainingMaterials;
