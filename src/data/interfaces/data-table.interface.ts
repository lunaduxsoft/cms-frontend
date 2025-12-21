import {
  ColumnDef,
  PaginationState,
  SortingState,
  VisibilityState,
  OnChangeFn,
} from "@tanstack/react-table";
import React from "react";

export interface ColumnConfig<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  columnVisibility?: VisibilityState;
  onColumnVisibilityChange?: OnChangeFn<VisibilityState>;
  showColumnVisibilityToggle?: boolean;
  enableColumnResize?: boolean;
}

export interface PaginationConfig {
  pagination: PaginationState;
  onPaginationChange: OnChangeFn<PaginationState>;
  pageCount: number;
  manualPagination?: boolean;
  totalRecords?: number;
}

export interface SearchConfig {
  searchQuery?: string;
  onSearchChange?: (query: string) => void;
  showSearch?: boolean;
  manualFiltering?: boolean;
}

export interface SortingConfig {
  sorting?: SortingState;
  onSortingChange?: OnChangeFn<SortingState>;
  showSorting?: boolean;
  manualSorting?: boolean;
}

export interface ToolbarConfig {
  handleAddNew?: () => void;
  addNewButtonLabel?:
    | React.ReactNode
    | ((props: { handleAddNew?: () => void }) => React.ReactNode);
  customActions?: React.ReactNode;
  navContent?: React.ReactNode;
  filter?: boolean;
  handleBulkUpload?: () => void;
  handleRefresh?: () => void;
  isRefreshing?: boolean;
  myPendingApprovalToggle?: any;
  assignUsersConfig?: {
    show: boolean;
    onClick: () => void;
  };
}

export interface NoDataConfig {
  title?: string;
  description?: string;
  icon?: React.ComponentType<{ size?: number; className?: string }>;
  className?: string;
}

interface ExpandableRowConfig<TData, TSubRow = any> {
  subRowsAccessor: (row: TData) => TSubRow[];
  renderSubRow: (subRow: TSubRow, parentRow: TData) => React.ReactNode;
}

export interface DisplayConfig<TData = any> {
  tableHeight?: string;
  noResultsMessage?: string;
  mainClass?: string;
  onRowClick?: (row: TData) => void;
  showHeaderTopBorder?: boolean;
  showHeaderBottomBorder?: boolean;
  noDataConfig?: NoDataConfig;
  topBarClass?: string;
  tableOffset?: string;
  expandableRowConfig?: ExpandableRowConfig<TData>;
  shrinkPagination?: boolean;
}

interface VisibilityConfig {
  hideTopbar?: boolean;
  hidePagination?: boolean;
  canWrite?: boolean;
}
export interface DataTableProps<TData, TValue> {
  data: TData[];
  slug?: string;
  columnConfig: ColumnConfig<TData, TValue>;
  paginationConfig?: PaginationConfig;
  isLoading?: boolean;
  searchConfig?: SearchConfig;
  sortingConfig?: SortingConfig;
  toolbarConfig?: ToolbarConfig;
  displayConfig?: DisplayConfig;
  onRowClick?: (row: TData) => void;
  dynamicLevels?: any;
  visibilityConfig?: VisibilityConfig;
  showBulkAssign?: boolean;
  onBulkAssign?: () => void;
}
export interface DependencyDataTableProps<TData, TValue> {
  data: TData[];
  slug?: string;
  columnConfig: ColumnConfig<TData, TValue>;
  isLoading?: boolean;
  paginationConfig: PaginationConfig;
  searchConfig?: SearchConfig;
  sortingConfig?: SortingConfig;
  onRowClick?: (row: TData) => void;
}
