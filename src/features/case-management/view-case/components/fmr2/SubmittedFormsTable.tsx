import React, { useState, useEffect, useMemo, useCallback } from "react";
import { ColumnDef, PaginationState, Updater } from "@tanstack/react-table";
import { AlertTriangle, Eye, InfoIcon } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  SubmittedFormRow,
  SubmittedFormsTableProps,
} from "@/data/interfaces/case/case-view.interface";
import { formatDate } from "@/utils/shared.utils";
import { truncateString } from "@/utils/string.utils";
import { EntityHierarchyDataTable } from "@/components/table/EntityHierarchyDataTable";
import ContentDisplayModal from "@/components/ui/custom/content-display-modal";

const SubmittedFormsTable: React.FC<SubmittedFormsTableProps> = ({
  cfm_id,
  caseId,
  fetchSubmittedForms,
  submittedFormsData,
  submittedFormsLoading,
  submittedFormsError,
  onRowClick,
  formTypeId,
  formSchemaHeaders,
  tablePagination,
  setTablePagination,
}) => {
  const isLoading = submittedFormsLoading[cfm_id];
  const error = submittedFormsError[cfm_id];
  const submissionData = submittedFormsData[cfm_id];
  const submittedForms = submissionData?.forms || [];
  const paginationInfo = submissionData?.pagination;

  const [isContentModalOpen, setIsContentModalOpen] = useState(false);
  const [modalContent, setModalContent] = useState("");
  const [modalTitle, setModalTitle] = useState("");

  const openContentModal = useCallback((content: string, title: string) => {
    setModalContent(content);
    setModalTitle(title);
    setIsContentModalOpen(true);
  }, []);

  const closeContentModal = useCallback(() => {
    setIsContentModalOpen(false);
    setModalContent("");
    setModalTitle("");
  }, []);

  const currentPagination = useMemo(
    () => tablePagination[cfm_id] || { pageIndex: 0, pageSize: 10 },
    [tablePagination, cfm_id]
  );

  useEffect(() => {
    if (caseId && cfm_id) {
      fetchSubmittedForms(caseId, cfm_id, currentPagination);
    }
  }, [caseId, cfm_id, fetchSubmittedForms, currentPagination]);

  const data: SubmittedFormRow[] = useMemo(() => {
    if (submittedForms.length === 0) return [];

    return submittedForms.flatMap((submissionItem) => {
      const allPossibleColumns = submissionItem.columns || [];
      let formattedSubmittedAt = null;
      if (submissionItem.submitted_at) {
        const date = new Date(submissionItem.submitted_at);
        if (!isNaN(date.getTime())) {
          formattedSubmittedAt = date.toISOString();
        }
      }
      return submissionItem.rows.map((row) => {
        const completeRowWithDefaults = allPossibleColumns.reduce(
          (acc, colName) => {
            acc[colName] = "";
            return acc;
          },
          {} as { [key: string]: any }
        );

        const newRow: SubmittedFormRow = {
          ...completeRowWithDefaults,
          ...row,
          form_submission_id: row.form_submission_id,
          submitted_at: formattedSubmittedAt || "",
          formTypeId: formTypeId,
        };
        return newRow;
      });
    });
  }, [submittedForms, formTypeId]);

  const columns: ColumnDef<SubmittedFormRow>[] = useMemo(() => {
    const getColumnKeys = (): string[] => {
      if (formSchemaHeaders && formSchemaHeaders.length > 0) {
        return formSchemaHeaders;
      }
      if (submittedForms.length > 0 && submittedForms[0].columns) {
        return submittedForms[0].columns;
      }
      return [];
    };

    const allKeys = getColumnKeys();

    if (allKeys.length === 0) return [];

    const dynamicColumns: ColumnDef<SubmittedFormRow>[] = [];
    const shouldTruncate = allKeys.length > 3;

    allKeys.forEach((key) => {
      const fullHeaderText = key
        .replace(/_/g, " ")
        .replace(/\b\w/g, (s) => s.toUpperCase());

      const headerToDisplay = shouldTruncate
        ? truncateString(fullHeaderText, 15)
        : fullHeaderText;
      const isDateField = fullHeaderText.toLowerCase().includes("date");

      dynamicColumns.push({
        id: key,
        accessorFn: (row) => row[key],
        header: () => (
          <div className="flex items-center space-x-1">
            <span className="font-normal">{headerToDisplay}</span>
            {shouldTruncate && fullHeaderText !== headerToDisplay && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <InfoIcon className="h-4 w-4 text-gray-500 hover:text-gray-700 transition-colors cursor-help" />
                </TooltipTrigger>
                <TooltipContent>
                  <p>{fullHeaderText}</p>
                </TooltipContent>
              </Tooltip>
            )}
          </div>
        ),
        cell: ({ row }) => {
          const value = row.original[key];
          const stringValue = String(value ?? "");
          if (isDateField) {
            const dateValue =
              typeof value === "string" || value instanceof Date ? value : null;
            return (
              <div>{dateValue ? formatDate(dateValue) : String(value)}</div>
            );
          }
          if (typeof value === "boolean") {
            return <div>{value ? "Yes" : "No"}</div>;
          }

          const LONG_CONTENT_THRESHOLD = 50;

          if (stringValue.length > LONG_CONTENT_THRESHOLD) {
            const truncatedDisplay = `${stringValue.slice(
              0,
              LONG_CONTENT_THRESHOLD
            )}...`;
            return (
              <div className="flex items-center justify-between space-x-2">
                <span className="flex-grow max-w-[calc(100%-30px)] block overflow-hidden text-ellipsis whitespace-nowrap">
                  {truncatedDisplay}
                </span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    openContentModal(stringValue, fullHeaderText);
                  }}
                  className="flex-shrink-0 text-blue-600 hover:text-blue-800 transition-colors"
                  aria-label={`View full content for ${fullHeaderText}`}
                >
                  <Eye className="h-4 w-4" />
                </button>
              </div>
            );
          }
          return <div>{stringValue}</div>;
        },
      });
    });

    return dynamicColumns;
  }, [submittedForms, openContentModal, formSchemaHeaders]);

  if (error) {
    return (
      <div className="flex items-center text-red-600 p-4 bg-red-50 rounded">
        <AlertTriangle className="h-5 w-5 mr-2" />
        <span>{error}</span>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto h-full">
      <EntityHierarchyDataTable
        data={data}
        isLoading={isLoading}
        columnConfig={{
          columns: columns,
        }}
        displayConfig={{
          onRowClick: (row: any) => onRowClick?.(row),
          mainClass: "flex-1 min-h-[400px]",
          showHeaderTopBorder: false,
          showHeaderBottomBorder: true,
        }}
        paginationConfig={{
          pagination: currentPagination,
          onPaginationChange: (updater: Updater<PaginationState>) => {
            const newPagination =
              typeof updater === "function"
                ? updater(currentPagination)
                : updater;
            setTablePagination((prev) => ({
              ...prev,
              [cfm_id]: newPagination,
            }));
          },

          pageCount: paginationInfo?.totalPages ?? -1,
          totalRecords: paginationInfo?.totalRecords ?? 0,
        }}
        visibilityConfig={{ hideTopbar: true }}
      />
      <ContentDisplayModal
        isOpen={isContentModalOpen}
        onClose={closeContentModal}
        title={modalTitle}
        content={modalContent}
      />
    </div>
  );
};

export default SubmittedFormsTable;
