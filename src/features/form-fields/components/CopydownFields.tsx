import { DependencyDataTable } from "@/components/table/DependencyDataTable";
import { DEBOUNCE_DELAY } from "@/data/constants/shared.constants";
import { PaginationState } from "@tanstack/react-table";
import React, { useCallback, useMemo, useState } from "react";
import { useDebounce } from "use-debounce";
import ConfirmationModal from "@/components/ui/custom/confirmation-modal";
import AddEditCopyCopyDown from "./AddCopydown";
import {
  useDeleteCopydownMutation,
  useGetCopydownQuery,
} from "@/store/workspace_settings/form-fields/copydownApiSlice";
import { copydownColumns } from "@/components/table/columns/form-fields/copydownColumns";

interface Props {
  formId: string;
  formFields: any[];
  canWrite: boolean;
}

const CopydownFields: React.FC<Props> = ({ formId, formFields, canWrite }) => {
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch] = useDebounce(searchInput, DEBOUNCE_DELAY);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCopydownId, setEditingCopydownId] = useState<string | null>(
    null
  );

  const [isConfirmationModalOpen, setIsConfirmationModalOpen] = useState(false);
  const [copydownToDeleteId, setCopydownToDeleteId] = useState<string | null>(
    null
  );
  const [isDeletingCopydown, setIsDeletingCopydown] = useState(false);

  const { data: copydownResponse, isLoading: isLoadingCopydown } =
    useGetCopydownQuery({
      id: formId,
      page: pagination.pageIndex + 1,
      limit: pagination.pageSize,
      search: debouncedSearch || undefined,
    });

  const paginationInfo = copydownResponse?.pagination;
  const pageCount = paginationInfo?.totalPages ?? -1;
  const totalRecords = paginationInfo?.totalRecords ?? 0;
  const copydown = copydownResponse?.data || [];
  const [deleteCopydown] = useDeleteCopydownMutation();

  const handleUpdate = (data: any) => {
    setEditingCopydownId(data.id);
    setIsModalOpen(true);
  };

  const handleDelete = (id: string) => {
    setCopydownToDeleteId(id);
    setIsConfirmationModalOpen(true);
  };

  const confirmCopydownDeletion = async () => {
    if (!copydownToDeleteId) return;
    setIsDeletingCopydown(true);
    try {
      await deleteCopydown(copydownToDeleteId).unwrap();
    } catch (error: any) {
      const errorMessage =
        error.data?.message ||
        error.message ||
        "Failed to delete the copydown. Please try again.";
      console.error("Deletion error:", errorMessage);
    } finally {
      setIsDeletingCopydown(false);
      setIsConfirmationModalOpen(false);
      setCopydownToDeleteId(null);
    }
  };

  const cancelCopydownDeletion = () => {
    setIsConfirmationModalOpen(false);
    setCopydownToDeleteId(null);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingCopydownId(null);
  };

  const columns = useMemo(
    () =>
      copydownColumns({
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
        data={copydown}
        isLoading={isLoadingCopydown}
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
        <AddEditCopyCopyDown
          isOpen={isModalOpen}
          onClose={handleCloseModal}
          formId={formId}
          fields={formFields}
          copyDownId={editingCopydownId}
        />
      )}
      <ConfirmationModal
        open={isConfirmationModalOpen}
        onOpenChange={setIsConfirmationModalOpen}
        title="Confirm Deletion"
        description={
          <>
            Are you sure you want to delete this copydown? This action cannot be
            undone.
          </>
        }
        onConfirm={confirmCopydownDeletion}
        onCancel={cancelCopydownDeletion}
        isConfirming={isDeletingCopydown}
        confirmText="Delete"
        confirmButtonClass="bg-red-600 hover:bg-red-700"
      />
    </div>
  );
};

export default CopydownFields;
