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
import { ChevronsUpDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { DataTableProps } from "@/data/interfaces/data-table.interface";
import { Skeleton } from "../ui/skeleton";
import { SearchBar } from "../ui/custom/search-bar";
import EmptyState from "../ui/custom/empty-state";
import Pagination from "../ui/custom/pagination";

export function DependencyDataTable<TData, TValue>({
  data,
  columnConfig,
  paginationConfig,
  isLoading,
  searchConfig = {},
  sortingConfig = {},
  visibilityConfig = {},
}: DataTableProps<TData, TValue>) {
  const {
    columns,
    columnVisibility: controlledColumnVisibility,
    onColumnVisibilityChange: setControlledColumnVisibility,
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
    manualSorting = false,
  } = sortingConfig;

  const { hideTopbar } = visibilityConfig;
  const [internalSorting, setInternalSorting] = useState<SortingState>([]);
  const [internalColumnVisibility, setInternalColumnVisibility] =
    useState<VisibilityState>({});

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

  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    onSearchChange?.(event.target.value);
  };

  const handleSearchClear = () => {
    onSearchChange?.("");
  };

  const memoizedColumns = useMemo(() => columns, [columns]);

  return (
    <div
      className={cn(
        "w-full flex flex-col overflow-hidden bg-white flex-1 overflow-y-auto relative"
      )}
    >
      {!hideTopbar && (
        <div className="p-4 px-8">
          {showSearch && (
            <SearchBar
              value={searchQuery}
              onChange={handleSearchChange}
              onClear={handleSearchClear}
              placeholder="Search..."
            />
          )}
        </div>
      )}

      <div className="flex-1 overflow-y-auto relative min-h-0">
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
        <Table className="min-w-full">
          <TableHeader className="sticky top-0 bg-white shadow-[inset_0_1px_0_rgba(0,0,0,0.08),inset_0_-1px_0_rgba(0,0,0,0.08)] z-10">
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow
                key={headerGroup.id}
                className="border-b border-gray-200"
              >
                {headerGroup.headers.map((header) => (
                  <TableHead
                    key={header.id}
                    className="px-4 py-2.5 text-left text-sm font-normal text-muted capitalize"
                    style={{
                      width:
                        header.getSize() !== 150 ? header.getSize() : undefined,
                    }}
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
                              : header.column.getNextSortingOrder() === "desc"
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
                  className="duration-150 hover:bg-gray-50"
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell
                      key={cell.id}
                      className="px-4 py-2.5 whitespace-nowrap text-sm text-gray-700 overflow-hidden text-ellipsis"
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
                  <EmptyState isLoading={isLoading} />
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
    </div>
  );
}
