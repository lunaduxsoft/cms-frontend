import React from "react";
import { Controller } from "react-hook-form";
import { CMDataTable } from "@/components/table/CMDataTable";
import FormModal from "@/components/forms/FormModal";
import { FormRendererDF } from "@/components/forms/FormRendererDF";
import SearchSelect from "@/components/ui/custom/search-select";
import { Label } from "@/components/ui/label";
import { Paragraph } from "@/components/ui/custom/typography";
import { useNotices } from "@/features/notices/hooks/useNotices";

const Notices: React.FC = () => {
  const {
    pagination,
    setPagination,
    searchInput,
    setSearchInput,
    formModalOpen,
    editingNoticeId,
    canWrite,
    isLoading,
    columns,
    tableData,
    pageCount,
    totalRecords,
    formFields,
    caseOptions,
    formMethods,
    openModal,
    handleRowClick,
    closeModal,
    handleFormSubmit,
    uploadedFiles,
    setUploadedFiles,
    setFormFields,
    fileInputRefs,
    refetchNotices,
  } = useNotices();

  const handleAttachmentDeleted = async (
    fieldId: string,
    attachmentId: string
  ) => {
    setFormFields((prevFields) =>
      prevFields.map((field) => {
        if (field.id === fieldId) {
          return {
            ...field,
            attachments: (field.attachments || []).filter(
              (att: any) => att.id !== attachmentId
            ),
          };
        }
        return field;
      })
    );

    try {
      await refetchNotices();
    } catch (error) {
      console.error(
        "Failed to refetch notices after deleting attachment:",
        error
      );
    }
  };

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = formMethods;

  return (
    <div className="m-[-12px]">
      <CMDataTable
        data={tableData}
        slug={`/notices`}
        isLoading={isLoading}
        onRowClick={handleRowClick}
        columnConfig={{ columns: columns, showColumnVisibilityToggle: true }}
        paginationConfig={{
          pagination,
          onPaginationChange: setPagination,
          pageCount,
          totalRecords,
        }}
        searchConfig={{
          searchQuery: searchInput,
          onSearchChange: setSearchInput,
          manualFiltering: true,
          showSearch: false,
        }}
        toolbarConfig={{
          ...(canWrite && {
            handleAddNew: openModal,
            addNewButtonLabel: "New Notice",
          }),
          filter: false,
        }}
        sortingConfig={{ manualSorting: false }}
      />
      {formModalOpen && (
        <FormModal
          title={
            canWrite
              ? editingNoticeId
                ? "Edit Notice"
                : "New Notice"
              : "View Notice"
          }
          onClose={closeModal}
          sheetModal={true}
          {...(canWrite ? { onSave: handleSubmit(handleFormSubmit) } : {})}
        >
          <form>
            <FormRendererDF
              fields={formFields}
              errors={errors}
              {...formMethods}
              uploadedFiles={uploadedFiles}
              setUploadedFiles={setUploadedFiles}
              onAttachmentDeleted={handleAttachmentDeleted}
              fileInputRefs={fileInputRefs}
            />
            {!editingNoticeId && (
              <div className="mt-6 border rounded">
                <div className="p-4 py-2 border-b">
                  <Paragraph>Associate Notice With Case</Paragraph>
                </div>
                <div className="p-4">
                  <Label htmlFor="case_id">Case ID</Label>
                  <Controller
                    name="fields.case_id"
                    control={control}
                    render={({ field }) => (
                      <SearchSelect
                        {...field}
                        onValueChange={field.onChange}
                        placeholder="Search and select a case..."
                        options={caseOptions.map((o) => ({
                          id: o.value,
                          name: o.label,
                        }))}
                        search={true}
                      />
                    )}
                  />
                </div>
              </div>
            )}
          </form>
        </FormModal>
      )}
    </div>
  );
};

export default Notices;
