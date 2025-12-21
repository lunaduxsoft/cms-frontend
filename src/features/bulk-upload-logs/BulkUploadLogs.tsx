import React, { useMemo, useState } from "react";
import { LuFileJson } from "react-icons/lu";
import SheetModal from "@/components/ui/custom/sheet-modal";
import { Button } from "@/components/ui/button";
import { bulkUploadLogsColumns } from "@/components/table/columns/bulk-uploads/bulkUploadLogsColumns";
import { useBulkUploadLogs } from "./hooks/useBulkUploadLogs";
import { DataTable } from "@/components/table/Datatable";
import { generateColumns } from "@/utils/column-generator";
import { iconMap } from "@/utils/icon-map";
import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
  TooltipProvider,
} from "@/components/ui/tooltip";

interface BulkUploadLogsProps {
  entityType: string;
  formId?: string;
  triggerVariant?: "default" | "case";
}

const BulkUploadLogs: React.FC<BulkUploadLogsProps> = ({
  entityType,
  formId,
  triggerVariant = "default",
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [shouldFetch, setShouldFetch] = useState(false);

  const {
    logs,
    logDetail,
    isLoading,
    logDetailLoading,
    pagination,
    paginationInfo,
    setPagination,
    selectedLogId,
    setSelectedLogId,
    searchInput,
    handleSearchInputChange,
  } = useBulkUploadLogs(entityType, formId ?? "", shouldFetch);

  const columns = useMemo(() => bulkUploadLogsColumns(), []);
  const pageCount = paginationInfo?.totalPages ?? -1;
  const totalRecords = paginationInfo?.totalRecords ?? 0;
  const handleRowClick = (rowData: any) => {
    setSelectedLogId(rowData.id);
  };
  const openDrawer = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsOpen(true);
    setShouldFetch(true);
  };

  const handleClose = () => {
    setIsOpen(false);
    setShouldFetch(false);
    setSelectedLogId(null);
  };

  const bulkUploadColumns = generateColumns({
    columnConfigs: [
      { accessorKey: "row_number", header: "Row Number" },
      { accessorKey: "error_message", header: "Error Message" },
    ],
    includeActions: false,
  });
  const ArrowLeft = iconMap["ArrowLeft"];

  return (
    <div>
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            {triggerVariant === "case" ? (
              <Button
                variant="outline"
                className="rounded-full w-9 h-9 border-dashed border-gray-300 text-gray-600 hover:bg-gray-100"
                onClick={openDrawer}
              >
                <LuFileJson className="h-4 w-4" />
              </Button>
            ) : (
              <Button
                variant="outline"
                className="font-light"
                onClick={openDrawer}
              >
                <LuFileJson />
              </Button>
            )}
          </TooltipTrigger>
          <TooltipContent side="top">
            <p>Bulk Upload Logs</p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>

      <SheetModal
        isOpen={isOpen}
        onClose={handleClose}
        title="Bulk Upload Logs"
        hideFooter
        maxWidth="max-w-4xl z-[500]"
      >
        <div className="flex flex-col h-full p-4">
          {!selectedLogId ? (
            <DataTable
              data={logs}
              isLoading={isLoading}
              columnConfig={{ columns, showColumnVisibilityToggle: false }}
              paginationConfig={{
                pagination,
                onPaginationChange: setPagination,
                pageCount,
                totalRecords: totalRecords,
              }}
              searchConfig={{
                searchQuery: searchInput,
                onSearchChange: handleSearchInputChange,
                manualFiltering: true,
              }}
              displayConfig={{
                mainClass: "mt-0",
                tableOffset: "50",
                onRowClick: handleRowClick,
              }}
              visibilityConfig={{ hideTopbar: true }}
            />
          ) : (
            <div>
              <Button variant="ghost" onClick={() => setSelectedLogId(null)}>
                <ArrowLeft /> Back
              </Button>{" "}
              <DataTable
                data={logDetail?.data?.bulkUploadAuditLog ?? []}
                columnConfig={{
                  columns: bulkUploadColumns,
                  showColumnVisibilityToggle: false,
                }}
                isLoading={logDetailLoading}
                paginationConfig={{
                  pagination: { pageIndex: 0, pageSize: 10 },
                  onPaginationChange: () => {},
                  totalRecords:
                    logDetail?.data?.bulkUploadAuditLog?.length || 0,
                  pageCount: 1,
                }}
                visibilityConfig={{ hideTopbar: true, hidePagination: true }}
                displayConfig={{
                  tableOffset: "40",
                  noDataConfig: { title: "No Errors Found", description: "" },
                }}
              />
            </div>
          )}
        </div>
      </SheetModal>
    </div>
  );
};

export default BulkUploadLogs;
