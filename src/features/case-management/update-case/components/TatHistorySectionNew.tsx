import React, { useCallback, useMemo, useState } from "react";
import TabButton from "@/components/ui/custom/tab-button";
import { TatExtensionDataTable } from "./TatExtensionDataTable";
import { TatType } from "@/data/enums/workflows.enums";
import { PaginationState } from "@tanstack/react-table";
import { extensionRequestsColumns } from "@/components/table/columns/case-management/tatExtensionRequestColumns";
import {
  ExtensionHistoryItem,
  useGetExtensionRequestsQuery,
  useUpdateTatApprovalMutation,
} from "@/store/case-management/updateCaseApiSlice";
import { TatApprovalStatus } from "@/data/enums/case-management.enums";
import { handleError } from "@/utils/shared.utils";
import RemarkModal from "./RemarkModal";
import { toastApi } from "@/components/toast/ToastProvider";

interface Props {
  caseId: string;
}
const TatHistorySectionNew: React.FC<Props> = ({ caseId }) => {
  const [historyPagination, setHistoryPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });
  const filters: Record<string, string> = caseId
    ? { caseId, filter: "all" }
    : { filter: "all" };

  const { data: extensionHistoryData, isLoading: isHistoryLoading } =
    useGetExtensionRequestsQuery({
      pagination: historyPagination,
      filters,
    });

  const [selectedApproval, setSelectedApproval] =
    useState<ExtensionHistoryItem | null>(null);
  const [actionType, setActionType] = useState<TatApprovalStatus | null>(null);
  const [updateTatApproval] = useUpdateTatApprovalMutation();
  const [activeHistoryTatType, setActiveHistoryTatType] = useState<TatType>(
    TatType.SUB_STATUS_TAT
  );
  const historyTatTabs: {
    key: TatType;
    label: string;
  }[] = [
    { key: TatType.SUB_STATUS_TAT, label: "Status TAT" },
    { key: TatType.USER_TAT, label: "User Level TAT" },
  ];

  const filteredHistoryData = useMemo(() => {
    if (!extensionHistoryData?.data) {
      return [];
    }
    return extensionHistoryData.data.filter(
      (item: any) => item.tat_type === activeHistoryTatType
    );
  }, [extensionHistoryData, activeHistoryTatType]);

  const resetActionState = () => {
    setSelectedApproval(null);
    setActionType(null);
  };

  const handleAction = useCallback(
    (approval: ExtensionHistoryItem, status: TatApprovalStatus) => {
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
        toastApi.error(
          response?.message ||
            "Failed to process the request. Please try again."
        );
      }
    } catch (error: any) {
      handleError(error);
    }
  };

  const historyColumns = useMemo(
    () => extensionRequestsColumns({ onAction: handleAction }),
    [handleAction]
  );

  return (
    <div className="flex flex-col h-full flex-1">
      <div className="flex border-b px-3">
        {historyTatTabs.map((tab) => (
          <TabButton
            key={tab.key}
            label={tab.label}
            isActive={activeHistoryTatType === tab.key}
            onClick={() => setActiveHistoryTatType(tab.key)}
          />
        ))}
      </div>
      <div className="flex-1 min-h-0">
        <TatExtensionDataTable
          data={filteredHistoryData}
          isLoading={isHistoryLoading}
          columnConfig={{
            columns: historyColumns,
            showColumnVisibilityToggle: false,
          }}
          paginationConfig={{
            pagination: historyPagination,
            onPaginationChange: setHistoryPagination,
            pageCount: extensionHistoryData?.pagination?.totalPages || 0,
            totalRecords: extensionHistoryData?.pagination?.totalRecords || 0,
          }}
        />
      </div>
      <RemarkModal
        isOpen={Boolean(selectedApproval)}
        onClose={resetActionState}
        onSubmit={handleSubmitRemark}
        actionType={actionType}
      />
    </div>
  );
};

export default TatHistorySectionNew;
