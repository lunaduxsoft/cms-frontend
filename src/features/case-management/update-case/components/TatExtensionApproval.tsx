import React, { useState, useMemo, useCallback } from "react";
import {
  useGetTatApprovalsQuery,
  useUpdateTatApprovalMutation,
} from "@/store/case-management/updateCaseApiSlice";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ApprovalItem,
  getApprovalColumns,
} from "@/components/table/columns/case-management/tatApprovalColumns";
import RemarkModal from "./RemarkModal";
import { PaginationState } from "@tanstack/react-table";
import { TatApprovalStatus } from "@/data/enums/case-management.enums";
import { CMDataTable } from "@/components/table/CMDataTable";
import { handleError } from "@/utils/shared.utils";
import { TatExtensionDataTable } from "./TatExtensionDataTable";
import { toastApi } from "@/components/toast/ToastProvider";

interface Props {
  caseId?: string;
  isModalView?: boolean;
}

const TatExtensionApproval: React.FC<Props> = ({ caseId, isModalView }) => {
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });
  const filters: Record<string, string> = {
    ...(isModalView && caseId ? { caseId } : {}),
    ...(isModalView ? {} : { filter: "all" }),
  };
  const { data, isLoading } = useGetTatApprovalsQuery({
    pagination,
    filters,
  });

  const approvals = data?.data || [];
  const serverPagination = data?.pagination;

  const [selectedApproval, setSelectedApproval] = useState<ApprovalItem | null>(
    null
  );
  const [actionType, setActionType] = useState<TatApprovalStatus | null>(null);
  const [updateTatApproval] = useUpdateTatApprovalMutation();

  const resetActionState = () => {
    setSelectedApproval(null);
    setActionType(null);
  };

  const handleAction = useCallback(
    (approval: ApprovalItem, status: TatApprovalStatus) => {
      setSelectedApproval(approval);
      setActionType(status);
    },
    []
  );
  const handleSubmitRemark = async (remark: string) => {
    if (!selectedApproval || !actionType) return;

    try {
      const response = await updateTatApproval({
        requestId: selectedApproval.id,
        payload: { status: actionType, approver_remark: remark },
        caseId: caseId ?? "",
      }).unwrap();

      if (response?.success) {
        toastApi.success(
          `Request has been successfully ${actionType.toLowerCase()}.`
        );
        resetActionState();
      } else {
        handleError(response?.message);
      }
    } catch (error: any) {
      handleError(error);
    }
  };

  const columns = useMemo(
    () => getApprovalColumns({ onAction: handleAction }),
    [handleAction]
  );

  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="space-y-2 p-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-12 w-full" />
          ))}
        </div>
      );
    }

    return (
      <div className={`${!isModalView ? "" : "h-[86.2%]"}`}>
        {isModalView ? (
          <TatExtensionDataTable
            data={approvals}
            isLoading={isLoading}
            columnConfig={{
              columns: columns,
            }}
            paginationConfig={{
              manualPagination: true,
              pagination,
              onPaginationChange: setPagination,
              pageCount: serverPagination?.totalPages ?? -1,
              totalRecords: serverPagination?.totalRecords ?? 0,
            }}
            searchConfig={{ showSearch: false }}
          />
        ) : (
          <CMDataTable
            data={approvals}
            isLoading={isLoading}
            columnConfig={{
              columns: columns,
            }}
            paginationConfig={{
              manualPagination: true,
              pagination,
              onPaginationChange: setPagination,
              pageCount: serverPagination?.totalPages ?? -1,
              totalRecords: serverPagination?.totalRecords ?? 0,
            }}
            searchConfig={{ showSearch: false }}
          />
        )}
      </div>
    );
  };

  return (
    <>
      {renderContent()}
      <RemarkModal
        isOpen={Boolean(selectedApproval)}
        onClose={resetActionState}
        onSubmit={handleSubmitRemark}
        actionType={actionType}
      />
    </>
  );
};

export default TatExtensionApproval;
