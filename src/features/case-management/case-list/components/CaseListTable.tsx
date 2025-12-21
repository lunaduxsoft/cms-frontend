import { CMDataTable } from "@/components/table/CMDataTable";
import { caseManagementColumns } from "@/components/table/columns/case-management/caseManagementColumns";
import { CaseData } from "../types/case-list.types";
import { useNavigate } from "react-router-dom";
import { useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

interface Props {
  data: CaseData[];
  dynamicLevels: string[];
  pagination: any;
  setPagination: any;
  sorting: any;
  setSorting: any;
  searchInput: string;
  onSearchChange: (q: string) => void;
  pageCount: number;
  totalRecords: number;
  isLoading: boolean;
  isFetching: boolean;
  onRowClick: (row: CaseData) => void;
  canCreateQuickAdd: boolean;
  onBulkUpload: () => void;
  onRefresh: () => void;
  refreshing: boolean;
  showBulkAssign?: boolean;
  onBulkAssign?: () => void;
}

const CaseListTable: React.FC<Props> = ({
  data,
  dynamicLevels,
  pagination,
  setPagination,
  sorting,
  setSorting,
  searchInput,
  onSearchChange,
  pageCount,
  totalRecords,
  isLoading,
  isFetching,
  onRowClick,
  canCreateQuickAdd,
  onBulkUpload,
  onRefresh,
  refreshing,
  showBulkAssign,
  onBulkAssign,
}) => {
  const navigate = useNavigate();
  const columns = caseManagementColumns(dynamicLevels);
  const renderAddCaseButton = useCallback(() => {
    const navigateToCreateCase = () => {
      navigate(`/case-management/create-case?quickAdd=true`);
    };

    return (
      <Button size="sm" className="h-9 !px-5" onClick={navigateToCreateCase}>
        <Plus size={16} /> Add Case
      </Button>
    );
  }, [navigate]);
  return (
    <CMDataTable
      data={data}
      isLoading={isLoading || isFetching}
      slug="/cases"
      columnConfig={{ columns, showColumnVisibilityToggle: true }}
      paginationConfig={{
        pagination,
        onPaginationChange: setPagination,
        pageCount,
        totalRecords,
      }}
      searchConfig={{
        searchQuery: searchInput,
        onSearchChange,
        manualFiltering: true,
      }}
      sortingConfig={{
        sorting,
        onSortingChange: setSorting,
        showSorting: true,
      }}
      toolbarConfig={{
        filter: true,
        ...(canCreateQuickAdd && {
          addNewButtonLabel: renderAddCaseButton,
          handleAddNew: () => {},
          handleBulkUpload: onBulkUpload,
          handleRefresh: onRefresh,
          isRefreshing: refreshing,
        }),
      }}
      onRowClick={onRowClick}
      dynamicLevels={dynamicLevels}
      showBulkAssign={showBulkAssign}
      onBulkAssign={onBulkAssign}
    />
  );
};

export default CaseListTable;
