import React from "react";
import { Paragraph, SmallText } from "@/components/ui/custom/typography";
import { CMDataTable } from "@/components/table/CMDataTable";
import { bulkAssignCaseColumns } from "@/components/table/columns/case-management/bulkAssignCaseColumns";

type WorkflowCasesState = Record<
  string,
  {
    data: any[];
    pagination: {
      pageIndex: number;
      pageSize: number;
      pageCount: number;
      totalRecords: number;
    };
    loading: boolean;
  }
>;

type Props = {
  workflowIds: string[];
  workflowCases: WorkflowCasesState;
  selectedWorkflowId: string | null;
  selectedCaseIds: string[];
  onToggleCase: (workflowId: string, caseId: string) => void;
  onToggleAllCases: (workflowId: string, allIds: string[]) => void;
  onPaginationChange: (
    workflowId: string,
    updaterOrValue:
      | ((old: { pageIndex: number; pageSize: number }) => {
          pageIndex: number;
          pageSize: number;
        })
      | { pageIndex: number; pageSize: number }
  ) => void;
  onGoToAssignUsers: () => void;
};

const CaseBulkAssignCaseListStep: React.FC<Props> = ({
  workflowIds,
  workflowCases,
  selectedWorkflowId,
  selectedCaseIds,
  onToggleCase,
  onToggleAllCases,
  onPaginationChange,
  onGoToAssignUsers,
}) => {
  if (!workflowIds.length) {
    return (
      <Paragraph className="mt-2">
        No workflows available. Apply a filter first.
      </Paragraph>
    );
  }

  return (
    <div className="space-y-6 mt-2">
      {workflowIds.map((id, index) => {
        const wfState = workflowCases[id];
        const pagination = wfState?.pagination || {
          pageIndex: 0,
          pageSize: 10,
          pageCount: 0,
          totalRecords: 0,
        };

        const columns = bulkAssignCaseColumns(
          wfState?.data || [],
          selectedWorkflowId === id ? selectedCaseIds : [],
          (caseId) => onToggleCase(id, caseId),
          (allIds) => onToggleAllCases(id, allIds)
        );

        return (
          <div key={id} className="border rounded-lg overflow-hidden bg-white">
            <div className="px-4 py-2 border-b flex items-center justify-between bg-slate-50">
              <Paragraph>
                Workflow: <span className="text-primary">{index + 1}</span>
              </Paragraph>

              <SmallText variant="muted">
                Total Cases:{" "}
                <span className="text-primary">{pagination.totalRecords}</span>
              </SmallText>
            </div>

            <CMDataTable
              data={wfState?.data || []}
              columnConfig={{
                columns,
              }}
              paginationConfig={{
                pagination: {
                  pageIndex: pagination.pageIndex,
                  pageSize: pagination.pageSize,
                },
                onPaginationChange: (value) => onPaginationChange(id, value),
                pageCount: pagination.pageCount,
                manualPagination: true,
                totalRecords: pagination.totalRecords,
              }}
              isLoading={wfState?.loading || false}
              searchConfig={{
                showSearch: false,
              }}
              sortingConfig={{
                showSorting: true,
              }}
              toolbarConfig={{
                handleAddNew: undefined,
                assignUsersConfig: {
                  show: selectedWorkflowId === id && selectedCaseIds.length > 0,
                  onClick: onGoToAssignUsers,
                },
              }}
              displayConfig={{
                tableHeight: "h-[600px]",
                noResultsMessage: "No cases found for this workflow.",
              }}
            />
          </div>
        );
      })}
    </div>
  );
};

export default CaseBulkAssignCaseListStep;
