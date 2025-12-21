import React, { useState, useMemo } from "react";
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
import { Input } from "../ui/input";
import { Search, Columns, X, ChevronsUpDown } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { DataTableProps } from "@/data/interfaces/data-table.interface";
import { Skeleton } from "../ui/skeleton";
import Pagination from "../ui/custom/pagination";
import TableNoData from "../ui/custom/table-no-data";

export function AnalyticsDataTable<TData extends { id?: any }, TValue>({
  data,
  columnConfig,
  paginationConfig,
  isLoading,
  searchConfig = {},
  sortingConfig = {},
  displayConfig = {},
}: DataTableProps<TData, TValue>) {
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
    tableHeight = "h-[calc(100vh-92px)]",
    noResultsMessage = "No results found.",
    noDataConfig,
  } = displayConfig;

  const [internalSorting, setInternalSorting] = useState<SortingState>([]);
  const [internalColumnVisibility, setInternalColumnVisibility] =
    useState<VisibilityState>({});
  const [searchExpanded, setSearchExpanded] = useState(Boolean(searchQuery));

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

  const handleRowClick = (row: TData) => {
    if (row && row.id) {
      const url = `/case-management/view-new/${row.id}`;
      window.open(url, "_blank", "noopener,noreferrer");
    }
  };

  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    onSearchChange?.(event.target.value);
  };

  const handleSearchClear = () => {
    onSearchChange?.("");
    setSearchExpanded(false);
  };

  const handleSearchToggle = () => {
    setSearchExpanded(!searchExpanded);
    if (searchExpanded) {
      onSearchChange?.("");
    }
  };
  const memoizedColumns = useMemo(() => columns, [columns]);

  // Check if there's no data
  const hasNoData = !isLoading && data.length === 0;

  return (
    <div
      className={cn(
        "w-full flex flex-col overflow-x-auto bg-white",
        tableHeight
      )}
    >
      <div className="flex justify-between items-center border-b p-3 pt-2 px-4">
        <div className="flex gap-2 items-center flex-wrap">
          {showSearch && (
            <div className="flex items-center">
              {searchExpanded ? (
                <div className="flex items-center bg-white border border-gray-300 rounded-md overflow-hidden pr-1 shadow-sm h-9">
                  <Input
                    placeholder="Search..."
                    value={searchQuery}
                    onChange={handleSearchChange}
                    className="border-0 focus-visible:ring-0 focus-visible:ring-offset-0 h-full text-sm pl-2 pr-1"
                    style={{ minWidth: "150px" }}
                  />
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={handleSearchClear}
                    className="h-7 w-7 text-gray-500 hover:text-gray-700"
                    title="Clear Search"
                  >
                    <X size={16} />
                  </Button>
                </div>
              ) : (
                <Button
                  variant="outline"
                  size="icon"
                  className="rounded-full w-9 h-9 border-gray-300 text-gray-600 hover:bg-gray-100"
                  onClick={handleSearchToggle}
                  title="Search"
                >
                  <Search size={16} />
                </Button>
              )}
            </div>
          )}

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
        </div>
      </div>

      {hasNoData ? (
        <TableNoData
          title={noDataConfig?.title || noResultsMessage}
          description={noDataConfig?.description}
          icon={noDataConfig?.icon}
          className={noDataConfig?.className}
        />
      ) : (
        <>
          <div className="flex-1 overflow-y-auto relative">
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
            <Table className="min-w-full table-fixed relative border-collapse">
              <TableHeader className="sticky top-0 z-20 bg-white">
                {table.getHeaderGroups().map((headerGroup) => (
                  <TableRow
                    key={headerGroup.id}
                    className="border-b border-gray-200"
                  >
                    {headerGroup.headers.map((header, index) => (
                      <TableHead
                        key={header.id}
                        className={cn(
                          "px-4 py-2.5 text-left text-sm bg-white font-normal text-muted capitalize",
                          index === 0 && "sticky left-0 z-30"
                        )}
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
              <TableBody className="bg-white divide-y divide-gray-200">
                {table.getRowModel().rows.length ? (
                  table.getRowModel().rows.map((row) => (
                    <TableRow
                      key={row.id}
                      data-state={row.getIsSelected() && "selected"}
                      className="duration-150 cursor-pointer hover:bg-gray-50"
                      onClick={() => handleRowClick(row.original)}
                    >
                      {row.getVisibleCells().map((cell, index) => (
                        <TableCell
                          key={cell.id}
                          className={cn(
                            "px-4 py-[17px] whitespace-nowrap text-sm text-gray-700 overflow-hidden text-ellipsis",
                            index === 0 &&
                              "sticky left-0 z-10 bg-white hover:bg-gray-50"
                          )}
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
          />
        </>
      )}
    </div>
  );
}
