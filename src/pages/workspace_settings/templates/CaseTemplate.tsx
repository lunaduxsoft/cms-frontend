import React, { useState, useMemo, useCallback } from "react";
import { PaginationState } from "@tanstack/react-table";
import { useDebounce } from "use-debounce";
import { useNavigate } from "react-router-dom";
import PageTitle from "@/components/ui/custom/page-title";
import AlertMessage from "@/components/ui/custom/alert";
import { DataTable } from "@/components/table/Datatable";
import ConfirmationModal from "@/components/ui/custom/confirmation-modal";
import PageLoader from "@/components/ui/custom/page-loader";
import { DEBOUNCE_DELAY } from "../customization/masterlist/Fields";
import {
  useGetTemplatesQuery,
  useToggleTemplateStatusMutation,
} from "@/store/workspace_settings/templates/templateGeneration";
import { toastApi } from "@/components/toast/ToastProvider";
import { caseTemplatesColumns } from "@/components/table/columns/email/caseTemplateColumns";

const TemplateGeneration: React.FC = () => {
  const navigate = useNavigate();
  const [templateToToggle, setTemplateToToggle] = useState<any>(null);
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch] = useDebounce(searchInput, DEBOUNCE_DELAY);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const canWrite = true;

  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });

  const {
    data: templatesResponse,
    isLoading,
    isFetching,
  } = useGetTemplatesQuery({
    page: pagination.pageIndex + 1,
    limit: pagination.pageSize,
    search: debouncedSearch || undefined,
  });

  const [toggleTemplateStatus] = useToggleTemplateStatusMutation();

  const templates = templatesResponse?.data || [];
  const paginationInfo = templatesResponse?.pagination;
  const pageCount = paginationInfo?.totalPages ?? -1;
  const totalRecords = paginationInfo?.totalRecords ?? 0;

  const handleAddNew = () => {
    navigate("add");
  };

  const handleEdit = useCallback(
    (row: any) => {
      navigate(`edit/${row.id}`);
    },
    [navigate]
  );

  const requestToggleConfirmation = useCallback((row: any) => {
    setTemplateToToggle(row);
  }, []);

  const closeConfirmModal = () => {
    setTemplateToToggle(null);
  };

  const toggleStatus = useCallback(async () => {
    if (!templateToToggle || isSubmitting) return;
    try {
      setIsSubmitting(true);
      const res = await toggleTemplateStatus({
        ids: [templateToToggle.id],
      }).unwrap();
      toastApi.success(res?.message || "Status updated");
      closeConfirmModal();
    } catch (err: any) {
      toastApi.error(err?.data?.message || err?.message || "Failed");
    } finally {
      setIsSubmitting(false);
    }
  }, [templateToToggle, isSubmitting, toggleTemplateStatus]);

  const columns = useMemo(
    () =>
      caseTemplatesColumns({
        handleUpdate: handleEdit,
        requestToggleConfirmation: requestToggleConfirmation,
        canWrite: canWrite,
      }),
    [handleEdit, requestToggleConfirmation, canWrite]
  );

  if (isLoading && templates.length === 0) return <PageLoader />;

  return (
    <div className="flex flex-col h-full px-2 lg:max-w-[85%] mx-auto">
      <PageTitle>Case Templates</PageTitle>
      <AlertMessage variant="primary" className="mt-2">
        Create and manage system templates using dynamic fields.
      </AlertMessage>
      <div className="flex-1 flex flex-col min-h-0">
        <DataTable
          data={templates}
          columnConfig={{ columns }}
          paginationConfig={{
            pagination,
            onPaginationChange: setPagination,
            pageCount,
            totalRecords,
          }}
          searchConfig={{
            searchQuery: searchInput,
            onSearchChange: (q) => setSearchInput(q),
          }}
          toolbarConfig={
            canWrite
              ? {
                  handleAddNew: handleAddNew,
                  addNewButtonLabel: "Add Template",
                }
              : undefined
          }
          displayConfig={{ onRowClick: handleEdit }}
          isLoading={isLoading || isFetching}
        />
      </div>

      {templateToToggle && (
        <ConfirmationModal
          open={Boolean(templateToToggle)}
          onOpenChange={(open) => !open && closeConfirmModal()}
          title="Toggle Template Status"
          description={`Mark template "${templateToToggle.name}" as ${
            templateToToggle.is_active ? "Inactive" : "Active"
          }?`}
          onConfirm={toggleStatus}
          onCancel={closeConfirmModal}
          isConfirming={isSubmitting}
          confirmText="Toggle"
        />
      )}
    </div>
  );
};

export default TemplateGeneration;
