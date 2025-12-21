import { DependencyDataTable } from "@/components/table/DependencyDataTable";
import { DEBOUNCE_DELAY } from "@/data/constants/shared.constants";
import { PaginationState } from "@tanstack/react-table";
import React, { useCallback, useMemo, useState } from "react";
import { useDebounce } from "use-debounce";
import ConfirmationModal from "@/components/ui/custom/confirmation-modal";
import {
  useDeleteSubmissionValidationMutation,
  useGetSubmissionValidationQuery,
} from "@/store/workspace_settings/form-fields/submissionValidationApiSlice";
import { submissionValidationColumns } from "@/components/table/columns/form-fields/submissionValidationColumns";
import AddSubmissionValidationModal from "./AddSubmissionValidation";

interface Props {
  formId: string;
  formFields: any[];
  canWrite: boolean;
}

const SubmissionValidationFields: React.FC<Props> = ({
  formId,
  formFields,
  canWrite,
}) => {
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch] = useDebounce(searchInput, DEBOUNCE_DELAY);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSubmissionValidationId, setEditingSubmissionValidationId] =
    useState<string | null>(null);

  const [isConfirmationModalOpen, setIsConfirmationModalOpen] = useState(false);
  const [submissionValidationToDeleteId, setSubmissionValidationToDeleteId] =
    useState<string | null>(null);
  const [isDeletingSubmissionValidation, setIsDeletingSubmissionValidation] =
    useState(false);

  const {
    data: submissionValidationResponse,
    isLoading: isLoadingSubmissionValidation,
  } = useGetSubmissionValidationQuery({
    id: formId,
    page: pagination.pageIndex + 1,
    limit: pagination.pageSize,
    search: debouncedSearch || undefined,
  });

  const paginationInfo = submissionValidationResponse?.pagination;
  const pageCount = paginationInfo?.totalPages ?? -1;
  const totalRecords = paginationInfo?.totalRecords ?? 0;
  const submissionValidation = submissionValidationResponse?.data || [];
  const [deleteSubmissionValidation] = useDeleteSubmissionValidationMutation();

  const handleUpdate = (data: any) => {
    setEditingSubmissionValidationId(data.id);
    setIsModalOpen(true);
  };

  const handleDelete = (id: string) => {
    setSubmissionValidationToDeleteId(id);
    setIsConfirmationModalOpen(true);
  };

  const confirmSubmissionValidationDeletion = async () => {
    if (!submissionValidationToDeleteId) return;
    setIsDeletingSubmissionValidation(true);
    try {
      await deleteSubmissionValidation(submissionValidationToDeleteId).unwrap();
    } catch (error: any) {
      const errorMessage =
        error.data?.message ||
        error.message ||
        "Failed to delete the submissionValidation. Please try again.";
      console.error("Deletion error:", errorMessage);
    } finally {
      setIsDeletingSubmissionValidation(false);
      setIsConfirmationModalOpen(false);
      setSubmissionValidationToDeleteId(null);
    }
  };

  const cancelSubmissionValidationDeletion = () => {
    setIsConfirmationModalOpen(false);
    setSubmissionValidationToDeleteId(null);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingSubmissionValidationId(null);
  };

  const columns = useMemo(
    () =>
      submissionValidationColumns({
        handleUpdate: handleUpdate,
        handleDelete: handleDelete,
        canWrite: canWrite,
      }),
    [handleUpdate, handleDelete, canWrite]
  );
  const handleSearchInputChange = useCallback(
    (query: string) => setSearchInput(query),
    []
  );
  return (
    <div className="h-full w-full flex flex-col">
      <DependencyDataTable
        data={submissionValidation}
        isLoading={isLoadingSubmissionValidation}
        columnConfig={{
          columns: columns,
          showColumnVisibilityToggle: false,
        }}
        paginationConfig={{
          pagination: pagination,
          onPaginationChange: setPagination,
          pageCount: pageCount,
          totalRecords: totalRecords,
        }}
        searchConfig={{
          searchQuery: searchInput,
          onSearchChange: handleSearchInputChange,
          manualFiltering: true,
        }}
      />
      {isModalOpen && (
        <AddSubmissionValidationModal
          isOpen={isModalOpen}
          onClose={handleCloseModal}
          formId={formId}
          fields={formFields}
          submissionValidationId={editingSubmissionValidationId}
        />
      )}
      <ConfirmationModal
        open={isConfirmationModalOpen}
        onOpenChange={setIsConfirmationModalOpen}
        title="Confirm Deletion"
        description={
          <>
            Are you sure you want to delete this submission validation? This
            action cannot be undone.
          </>
        }
        onConfirm={confirmSubmissionValidationDeletion}
        onCancel={cancelSubmissionValidationDeletion}
        isConfirming={isDeletingSubmissionValidation}
        confirmText="Delete"
        confirmButtonClass="bg-red-600 hover:bg-red-700"
      />
    </div>
  );
};

export default SubmissionValidationFields;
