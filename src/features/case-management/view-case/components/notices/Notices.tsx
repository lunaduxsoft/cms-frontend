import { PaginationState } from "@tanstack/react-table";
import React, { useMemo, useState } from "react";
import CreateNotice from "./CreateNotice";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useGetNoticeConfigQuery,
  useGetNoticeQuery,
} from "@/store/workspace_settings/modules/noticesModuleApiSlice";
import { buildNoticeColumns } from "@/components/table/columns/modules/noticesColumns";
import { EntityHierarchyDataTable } from "@/components/table/EntityHierarchyDataTable";
import EmptyState from "@/components/ui/custom/empty-state";

interface NoticesProps {
  id: string;
  trigger: number;
  canWrite: boolean;
}

interface SelectedNotice {
  submissionId: string;
  mappingId: string;
}

const Notices: React.FC<NoticesProps> = ({ id, canWrite }) => {
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });

  const [isCreateNoticeModalOpen, setIsCreateNoticeModalOpen] = useState(false);
  const [selectedNotice, setSelectedNotice] = useState<SelectedNotice | null>(
    null
  );

  const { data: configData } = useGetNoticeConfigQuery();
  const noticesConfig = configData?.data;

  const {
    data: noticeResponse,
    isLoading: isLoadingNoticesInitial,
    isFetching: isFetchingNoticesSubsequently,
    refetch: refetchNotices,
  } = useGetNoticeQuery(
    {
      caseId: id,
      page: pagination.pageIndex + 1,
      limit: pagination.pageSize,
      formId: noticesConfig?.form_id || "",
    },
    {
      skip: !noticesConfig?.form_id,
    }
  );

  const handleRowClick = (row: any) => {
    if (!canWrite) return;
    const submissionId = row?.form_submission_id;
    const mappingId = row?.notice_mapping_id;
    if (submissionId && mappingId) {
      setSelectedNotice({ submissionId, mappingId });
      setIsCreateNoticeModalOpen(true);
    }
  };

  const columns = useMemo(() => {
    const headers = noticeResponse?.data?.[0]?.columns || [];
    const rows = noticeResponse?.data?.[0]?.rows || [];

    return buildNoticeColumns(headers, rows, {
      excludeHeaders: [],
      truncateLength: 20,
      maxCellWidth: "max-w-[220px]",
    });
  }, [noticeResponse]);

  const tableData = useMemo(
    () => noticeResponse?.data?.[0]?.rows ?? [],
    [noticeResponse]
  );

  const paginationInfo = noticeResponse?.pagination;
  const pageCount = paginationInfo?.totalPages ?? 0;
  const totalRecords = paginationInfo?.totalRecords ?? 0;

  const handleCreateNoticeModalClose = () => {
    setIsCreateNoticeModalOpen(false);
    setSelectedNotice(null);
  };

  const isLoading = isLoadingNoticesInitial || isFetchingNoticesSubsequently;

  return (
    <div className="flex flex-col h-full">
      {isLoading ? (
        <div className="space-y-4 px-4">
          <Skeleton className="h-10 w-full" />
          {Array.from({ length: pagination.pageSize }).map((_, i) => (
            <Skeleton key={i} className="h-10 w-full" />
          ))}
          <Skeleton className="h-10 w-full" />
        </div>
      ) : tableData.length > 0 ? (
        <div className="flex-1 flex flex-col min-h-0">
          <EntityHierarchyDataTable
            data={tableData}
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
            isLoading={isLoading}
            displayConfig={{
              onRowClick: handleRowClick,
              showHeaderTopBorder: false,
            }}
            visibilityConfig={{
              hideTopbar: true,
              canWrite: canWrite,
            }}
          />
        </div>
      ) : (
        <EmptyState
          title="No Notices Available"
          description="Please add a new notice
            to get started."
        />
      )}

      {isCreateNoticeModalOpen && (
        <CreateNotice
          isOpen={isCreateNoticeModalOpen}
          onClose={handleCreateNoticeModalClose}
          caseId={id}
          onSuccess={refetchNotices}
          noticeId={selectedNotice?.submissionId}
          noticeMappingId={selectedNotice?.mappingId}
        />
      )}
    </div>
  );
};

export default Notices;
