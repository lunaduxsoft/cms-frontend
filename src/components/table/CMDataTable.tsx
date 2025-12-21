import { useState, useMemo } from "react";
import {
  flexRender,
  getCoreRowModel,
  useReactTable,
  SortingState,
  getSortedRowModel,
  VisibilityState,
  getPaginationRowModel,
  OnChangeFn,
} from "@tanstack/react-table";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "../ui/button";
import {
  Plus,
  Columns,
  SlidersHorizontal,
  ChevronsUpDown,
  UploadIcon,
  RefreshCw,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { DataTableProps } from "@/data/interfaces/data-table.interface";
import { useSelector } from "react-redux";
import { RootState } from "@/store/store";
import { Skeleton } from "../ui/skeleton";
import Pagination from "../ui/custom/pagination";
import { ExpandableSearchBar } from "../ui/custom/expandable-searchbar";
import TableNoData from "../ui/custom/table-no-data";
import { usePageInfo } from "@/layout/hooks";
import BulkUploadLogs from "@/features/bulk-upload-logs/BulkUploadLogs";
import { LiaMailBulkSolid } from "react-icons/lia";
import Filter from "@/features/case-management/advance-filter/Filter";

export function CMDataTable<TData, TValue>({
  data,
  columnConfig,
  paginationConfig,
  isLoading,
  searchConfig = {},
  sortingConfig = {},
  toolbarConfig = {},
  displayConfig = {},
  onRowClick,
  showBulkAssign = false,
  onBulkAssign,
}: DataTableProps<TData, TValue>) {
  const { title, Icon } = usePageInfo();

  const {
    columns,
    columnVisibility: controlledColumnVisibility,
    onColumnVisibilityChange: setControlledColumnVisibility,
    showColumnVisibilityToggle = true,
  } = columnConfig;

  const {
    pagination,
    onPaginationChange,
    pageCount,
    manualPagination = true,
    totalRecords,
  } = paginationConfig || {};

  const {
    searchQuery = "",
    onSearchChange,
    showSearch = true,
    manualFiltering = true,
  } = searchConfig;

  const {
    sorting: controlledSorting,
    onSortingChange: setControlledSorting,
    showSorting = true,
    manualSorting = true,
  } = sortingConfig;

  const {
    handleAddNew,
    addNewButtonLabel = "New Item",
    customActions,
    filter,
    handleBulkUpload,
    handleRefresh,
    isRefreshing = false,
    assignUsersConfig,
  } = toolbarConfig;

  const {
    tableHeight = "h-[calc(100vh-65px)]",
    noResultsMessage = "No Cases found.",
  } = displayConfig;

  const [internalSorting, setInternalSorting] = useState<SortingState>([]);
  const [internalColumnVisibility, setInternalColumnVisibility] =
    useState<VisibilityState>({});

  // Get applied filter groups from Redux store
  const { appliedFilterGroups } = useSelector(
    (state: RootState) => state.filters
  );

  // Calculate total filters count
  const totalFiltersCount = useMemo(() => {
    return appliedFilterGroups.reduce(
      (total, group) => total + Object.keys(group.filters).length,
      0
    );
  }, [appliedFilterGroups]);

  const isSortingControlled = controlledSorting !== undefined;
  const sorting = isSortingControlled ? controlledSorting : internalSorting;
  const setSorting: OnChangeFn<SortingState> = isSortingControlled
    ? setControlledSorting!
    : setInternalSorting;

  const isColumnVisibilityControlled = controlledColumnVisibility !== undefined;
  const columnVisibility = isColumnVisibilityControlled
    ? controlledColumnVisibility
    : internalColumnVisibility;
  const setColumnVisibility: OnChangeFn<VisibilityState> =
    isColumnVisibilityControlled
      ? setControlledColumnVisibility!
      : setInternalColumnVisibility;

  const table = useReactTable({
    data,
    columns,
    pageCount: pageCount ?? -1,
    state: {
      sorting,
      pagination,
      columnVisibility,
    },
    onPaginationChange,
    onSortingChange: setSorting,
    onColumnVisibilityChange: setColumnVisibility,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    manualPagination,
    manualSorting,
    manualFiltering,
    debugTable: false,
  });

  const handleSearchChange = (value: string) => {
    onSearchChange?.(value);
  };

  const [showFilter, setShowFilter] = useState<boolean>(false);
  const memoizedColumns = useMemo(() => columns, [columns]);

  // Check if there's no data
  const hasNoData = !isLoading && data.length === 0;

  return (
    <div className={cn("w-full flex flex-col bg-white", tableHeight)}>
      <div className="flex justify-between items-center p-3 pt-2 px-4">
        <div className="flex items-center gap-2">
          {filter && (
            <Button
              variant="outline"
              className="border border-gray-200 border-dashed text-muted"
              onClick={() => setShowFilter(true)}
            >
              <SlidersHorizontal size={16} className="mr-2" />
              Filter
              {totalFiltersCount > 0 && (
                <span className="ml-2 bg-blue-100 text-blue-600 text-xs font-medium px-2 py-0.5 rounded-full">
                  {totalFiltersCount}
                </span>
              )}
            </Button>
          )}
          {showBulkAssign && (
            <Button
              variant="outline"
              className="border border-gray-200 border-dashed text-muted"
              onClick={onBulkAssign}
            >
              <LiaMailBulkSolid />
              Bulk Assign
            </Button>
          )}
          {assignUsersConfig?.show && (
            <Button
              size="sm"
              variant="outline"
              onClick={assignUsersConfig.onClick}
            >
              Assign Users
            </Button>
          )}

          <Filter isOpen={showFilter} onClose={() => setShowFilter(false)} />
        </div>

        <div className="flex gap-2 items-center flex-wrap">
          {showSearch && (
            <div className="flex items-center">
              <ExpandableSearchBar
                value={searchQuery}
                onSearchChange={handleSearchChange}
                placeholder="Search..."
                className="max-w-xs"
              />
            </div>
          )}

          {customActions}

          {showColumnVisibilityToggle && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  size="icon"
                  className="rounded-full w-9 h-9 border-dashed border-gray-300 text-gray-600 hover:bg-gray-100"
                  title="Toggle Columns"
                >
                  <Columns size={16} />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {table
                  .getAllColumns()
                  .filter(
                    (column) =>
                      typeof column.accessorFn !== "undefined" &&
                      column.getCanHide()
                  )
                  .map((column) => {
                    const formatColumnId = (id: string) => {
                      if (!id) return "";
                      return id
                        .replace(/_/g, " ")
                        .replace(/\b\w/g, (char) => char.toUpperCase());
                    };
                    return (
                      <DropdownMenuCheckboxItem
                        key={column.id}
                        className="capitalize"
                        checked={column.getIsVisible()}
                        onCheckedChange={(value) =>
                          column.toggleVisibility(Boolean(value))
                        }
                      >
                        {formatColumnId(column.id)}{" "}
                      </DropdownMenuCheckboxItem>
                    );
                  })}
              </DropdownMenuContent>
            </DropdownMenu>
          )}

          {handleBulkUpload && (
            <div className="flex items-center gap-2">
              {" "}
              <Button
                variant="outline"
                className="rounded-full w-9 h-9 border-dashed border-gray-300 text-gray-600 hover:bg-gray-100"
                onClick={handleBulkUpload}
              >
                <UploadIcon />
              </Button>
              <BulkUploadLogs
                entityType="FORM_SUBMISSION"
                formId=""
                triggerVariant="case"
              />
            </div>
          )}
          {handleRefresh && (
            <Button
              variant="outline"
              size="icon"
              className="rounded-full w-9 h-9 border-dashed border-gray-300 text-gray-600 hover:bg-gray-100"
              onClick={handleRefresh}
              disabled={isRefreshing}
              title="Refresh table data"
            >
              <RefreshCw
                size={16}
                className={cn(isRefreshing && "animate-spin")}
              />
            </Button>
          )}
          {handleAddNew && (
            <>
              {typeof addNewButtonLabel === "function" ? (
                addNewButtonLabel({ handleAddNew })
              ) : (
                <Button onClick={handleAddNew} size="sm" className="h-9">
                  <Plus size={16} /> {addNewButtonLabel}
                </Button>
              )}
            </>
          )}
        </div>
      </div>

      {hasNoData ? (
        <TableNoData
          title={`No ${title} found.`}
          description={`You're all caught up. Start creating cases to get started.`}
          icon={
            Icon as React.ComponentType<{ size?: number; className?: string }>
          }
          button={
            handleAddNew && (
              <div className="mt-4">
                {typeof addNewButtonLabel === "function" ? (
                  addNewButtonLabel({ handleAddNew })
                ) : (
                  <Button onClick={handleAddNew} size="sm" className="h-9">
                    <Plus size={16} /> {addNewButtonLabel}
                  </Button>
                )}
              </div>
            )
          }
        />
      ) : (
        <>
          <div className="h-[81vh] relative overflow-auto">
            {isLoading && (
              <div className="absolute inset-0 bg-white bg-opacity-70 flex flex-col justify-between p-4 z-20">
                <div className="space-y-3 flex-grow">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="flex items-center space-x-4">
                      <Skeleton className="h-8 w-full" />
                      <Skeleton className="h-8 w-1/5" />
                      <Skeleton className="h-8 w-2/5" />
                      <Skeleton className="h-8 w-1/5" />
                      <Skeleton className="h-8 w-1/5" />
                    </div>
                  ))}
                </div>
              </div>
            )}
            <Table className="min-w-full table-fixed">
              <TableHeader className="sticky top-0 bg-white shadow-[inset_0_1px_0_rgba(0,0,0,0.08),inset_0_-1px_0_rgba(0,0,0,0.08)] z-10">
                {table.getHeaderGroups().map((headerGroup) => (
                  <TableRow key={headerGroup.id}>
                    {headerGroup.headers.map((header) => (
                      <TableHead
                        key={header.id}
                        className="px-4 py-2.5 text-left text-sm font-normal text-muted capitalize"
                        style={{ width: header.getSize() }}
                        colSpan={header.colSpan}
                      >
                        {header.isPlaceholder ? null : (
                          <div
                            className={cn(
                              "flex items-center gap-1",
                              header.column.getCanSort() && showSorting
                                ? "cursor-pointer select-none"
                                : ""
                            )}
                            onClick={header.column.getToggleSortingHandler()}
                            title={
                              header.column.getCanSort() && showSorting
                                ? header.column.getNextSortingOrder() === "asc"
                                  ? "Sort ascending"
                                  : header.column.getNextSortingOrder() ===
                                    "desc"
                                  ? "Sort descending"
                                  : "Clear sort"
                                : undefined
                            }
                          >
                            {flexRender(
                              header.column.columnDef.header,
                              header.getContext()
                            )}
                            {header.column.getCanSort() && showSorting && (
                              <ChevronsUpDown
                                size={14}
                                className="ml-1 text-gray-400"
                              />
                            )}
                          </div>
                        )}
                      </TableHead>
                    ))}
                  </TableRow>
                ))}
              </TableHeader>
              <TableBody className="bg-white divide-y divide-gray-200 space-y-4">
                {table.getRowModel().rows.length ? (
                  table.getRowModel().rows.map((row) => (
                    <TableRow
                      key={row.id}
                      data-state={row.getIsSelected() && "selected"}
                      className={cn(
                        "duration-150",
                        onRowClick && "cursor-pointer hover:bg-gray-50"
                      )}
                      onClick={() => onRowClick?.(row.original)}
                    >
                      {row.getVisibleCells().map((cell) => (
                        <TableCell
                          key={cell.id}
                          className="px-4 py-[17px] whitespace-nowrap text-sm text-gray-700 overflow-hidden text-ellipsis"
                          style={{ maxWidth: cell.column.getSize() }}
                          title={
                            typeof cell.getValue() === "string" ||
                            typeof cell.getValue() === "number"
                              ? String(cell.getValue())
                              : undefined
                          }
                        >
                          {flexRender(
                            cell.column.columnDef.cell,
                            cell.getContext()
                          )}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell
                      colSpan={memoizedColumns.length}
                      className="h-24 text-center text-gray-500"
                    >
                      {isLoading ? "Loading..." : noResultsMessage}
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>

          <Pagination
            totalRecords={
              manualPagination && totalRecords !== undefined
                ? totalRecords
                : table.getFilteredRowModel().rows.length
            }
            pagination={{
              pageIndex: table.getState().pagination.pageIndex,
              pageSize: table.getState().pagination.pageSize,
            }}
            pageCount={table.getPageCount()}
            isSubmitting={isLoading}
            onPaginationChange={(value) => {
              if (typeof value === "function") return;
              table.setPageSize(value.pageSize);
              table.setPageIndex(value.pageIndex);
            }}
            mainClassName="p-3.5"
          />
        </>
      )}
    </div>
  );
}
