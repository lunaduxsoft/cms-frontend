import { dependencyColumns } from "@/components/table/columns/form-fields/dependencyColumns";
import { DependencyDataTable } from "@/components/table/DependencyDataTable";
import { DEBOUNCE_DELAY } from "@/data/constants/shared.constants";
import {
  useGetDependencyQuery,
  useDeleteDependencyMutation,
} from "@/store/workspace_settings/form-fields/dependencyApiSlice";
import { PaginationState } from "@tanstack/react-table";
import React, { useCallback, useMemo, useState } from "react";
import { useDebounce } from "use-debounce";
import ConfirmationModal from "@/components/ui/custom/confirmation-modal";
import AddEditDependencyModal from "./AddDependency";

interface Props {
  formId: string;
  formFields: any[];
  canWrite: boolean;
}

const DependencyField: React.FC<Props> = ({ formId, formFields, canWrite }) => {
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch] = useDebounce(searchInput, DEBOUNCE_DELAY);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingDependencyId, setEditingDependencyId] = useState<string | null>(
    null
  );

  const [isConfirmationModalOpen, setIsConfirmationModalOpen] = useState(false);
  const [dependencyToDeleteId, setDependencyToDeleteId] = useState<
    string | null
  >(null);
  const [isDeletingDependency, setIsDeletingDependency] = useState(false);

  const { data: dependencyResponse, isLoading: isLoadingDependencies } =
    useGetDependencyQuery({
      id: formId,
      page: pagination.pageIndex + 1,
      limit: pagination.pageSize,
      search: debouncedSearch || undefined,
    });

  const paginationInfo = dependencyResponse?.pagination;
  const pageCount = paginationInfo?.totalPages ?? -1;
  const totalRecords = paginationInfo?.totalRecords ?? 0;
  const dependencies = dependencyResponse?.data || [];
  const [deleteDependency] = useDeleteDependencyMutation();

  const handleUpdate = (data: any) => {
    setEditingDependencyId(data.id);
    setIsModalOpen(true);
  };

  const handleDelete = (dependencyId: string) => {
    setDependencyToDeleteId(dependencyId);
    setIsConfirmationModalOpen(true);
  };

  const confirmDependencyDeletion = async () => {
    if (!dependencyToDeleteId) return;

    setIsDeletingDependency(true);
    try {
      await deleteDependency(dependencyToDeleteId).unwrap();
    } catch (error: any) {
      const errorMessage =
        error.data?.message ||
        error.message ||
        "Failed to delete the dependency. Please try again.";
      console.error("Deletion error:", errorMessage);
    } finally {
      setIsDeletingDependency(false);
      setIsConfirmationModalOpen(false);
      setDependencyToDeleteId(null);
    }
  };

  const cancelDependencyDeletion = () => {
    setIsConfirmationModalOpen(false);
    setDependencyToDeleteId(null);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingDependencyId(null);
  };

  const columns = useMemo(
    () =>
      dependencyColumns({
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
        data={dependencies}
        isLoading={isLoadingDependencies}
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
        <AddEditDependencyModal
          isOpen={isModalOpen}
          onClose={handleCloseModal}
          formId={formId}
          formFields={formFields}
          dependencyId={editingDependencyId}
        />
      )}
      <ConfirmationModal
        open={isConfirmationModalOpen}
        onOpenChange={setIsConfirmationModalOpen}
        title="Confirm Deletion"
        description={
          <>
            Are you sure you want to delete this dependency? This action cannot
            be undone.
          </>
        }
        onConfirm={confirmDependencyDeletion}
        onCancel={cancelDependencyDeletion}
        isConfirming={isDeletingDependency}
        confirmText="Delete"
        confirmButtonClass="bg-red-600 hover:bg-red-700"
      />
    </div>
  );
};

export default DependencyField;
