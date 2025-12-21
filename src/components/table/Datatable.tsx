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
  ColumnSizingState,
  ColumnSizingInfoState,
  getExpandedRowModel,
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
  ChevronDown,
  ChevronRight,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { DataTableProps } from "@/data/interfaces/data-table.interface";
import { Skeleton } from "../ui/skeleton";
import EmptyState from "../ui/custom/empty-state";
import TableNoData from "../ui/custom/table-no-data";
import Pagination from "../ui/custom/pagination";
import { ExpandableSearchBar } from "../ui/custom/expandable-searchbar";

export function DataTable<TData, TValue>({
  data,
  columnConfig,
  paginationConfig,
  isLoading,
  searchConfig = {},
  sortingConfig = {},
  toolbarConfig = {},
  displayConfig = {},
  visibilityConfig = {},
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
    manualSorting = false,
  } = sortingConfig;

  const {
    handleAddNew,
    addNewButtonLabel = "New Item",
    customActions,
    navContent,
    filter,
  } = toolbarConfig;

  const {
    noResultsMessage = "No results found.",
    mainClass,
    onRowClick,
    noDataConfig,
    topBarClass,
    tableOffset = 150,
    expandableRowConfig,
  } = displayConfig;

  const { hideTopbar, hidePagination } = visibilityConfig;

  const [internalSorting, setInternalSorting] = useState<SortingState>([]);
  const [internalColumnVisibility, setInternalColumnVisibility] =
    useState<VisibilityState>({});
  const [columnSizing, setColumnSizing] = useState<ColumnSizingState>({});
  const [columnSizingInfo, setColumnSizingInfo] =
    useState<ColumnSizingInfoState>({} as ColumnSizingInfoState);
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

  const handleSearchChange = (value: string) => {
    onSearchChange?.(value);
  };

  const memoizedColumns = useMemo(() => columns, [columns]);

  const effectiveColumns = useMemo(() => {
    if (!expandableRowConfig) return columns;

    return [
      {
        id: "expander",
        header: "",
        size: 40,
        cell: ({ row }) => (
          <button
            onClick={(e) => {
              e.stopPropagation();
              row.toggleExpanded?.();
            }}
            className="p-1 text-gray-500 hover:text-gray-700"
          >
            {row.getIsExpanded() ? (
              <ChevronDown size={16} />
            ) : (
              <ChevronRight size={16} />
            )}
          </button>
        ),
      },
      ...columns,
    ];
  }, [columns, expandableRowConfig]);

  const table = useReactTable({
    data,
    columns: effectiveColumns,
    pageCount: pageCount ?? -1,
    state: {
      sorting,
      pagination,
      columnVisibility,
      columnSizing,
      columnSizingInfo,
    },
    onPaginationChange,
    onSortingChange: setSorting,
    onColumnVisibilityChange: setColumnVisibility,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getExpandedRowModel: expandableRowConfig
      ? getExpandedRowModel()
      : undefined,
    onColumnSizingChange: setColumnSizing,
    onColumnSizingInfoChange: setColumnSizingInfo,
    columnResizeMode: "onChange",
    manualPagination,
    manualSorting,
    manualFiltering,
    debugTable: false,
  });

  // Check if there's no data
  const hasNoData = !isLoading && data.length === 0;

  return (
    <div
      className={cn(
        "w-full h-full flex flex-col bg-white relative mt-4",
        mainClass
      )}
    >
      {!hideTopbar && (
        <div
          className={cn(
            "flex justify-between items-center p-3 px-0 border-t flex-shrink-0",
            topBarClass
          )}
        >
          <div>{navContent}</div>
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
            {filter && (
              <Button variant="outline" className="border border-gray-200">
                <SlidersHorizontal size={16} className="mr-2" /> Filter
              </Button>
            )}
            {handleAddNew && (
              <>
                {typeof addNewButtonLabel === "function" ? (
                  addNewButtonLabel({ handleAddNew })
                ) : (
                  <Button onClick={handleAddNew}>
                    <Plus size={16} /> {addNewButtonLabel}
                  </Button>
                )}
              </>
            )}
          </div>
        </div>
      )}

      {hasNoData ? (
        <TableNoData
          title={noDataConfig?.title || noResultsMessage}
          description={noDataConfig?.description}
          icon={noDataConfig?.icon}
          className={noDataConfig?.className}
        />
      ) : (
        <div
          className="flex-1 relative"
          style={{
            minHeight: "200px",
            height: `calc(100vh - ${tableOffset}px)`,
            maxHeight: `calc(100vh - ${tableOffset}px)`,
          }}
        >
          <div className="absolute inset-0 flex flex-col">
            <div className="flex-1 overflow-auto">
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
                    <TableRow
                      key={headerGroup.id}
                      className="border-y border-gray-200"
                    >
                      {headerGroup.headers.map((header) => (
                        <TableHead
                          key={header.id}
                          colSpan={header.colSpan}
                          style={{
                            width: header.getSize(),
                          }}
                          className="relative group px-4 py-2.5 text-left text-sm font-normal text-muted capitalize"
                        >
                          {header.isPlaceholder
                            ? null
                            : flexRender(
                                header.column.columnDef.header,
                                header.getContext()
                              )}

                          {header.column.getCanResize() && (
                            <div
                              onMouseDown={header.getResizeHandler()}
                              onTouchStart={header.getResizeHandler()}
                              className="absolute right-0 top-0 h-full w-1 cursor-col-resize select-none touch-none bg-transparent group-hover:bg-gray-300"
                            />
                          )}
                        </TableHead>
                      ))}
                    </TableRow>
                  ))}
                </TableHeader>
                <TableBody className="bg-white divide-y divide-gray-200">
                  {table.getRowModel().rows.length ? (
                    table.getRowModel().rows.map((row) => (
                      <React.Fragment key={row.id}>
                        <TableRow
                          data-state={row.getIsSelected() && "selected"}
                          className={`duration-150 hover:bg-gray-50 ${
                            onRowClick ? "cursor-pointer" : ""
                          }`}
                          onClick={() => onRowClick?.(row.original)}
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

                        {row.getIsExpanded() && expandableRowConfig && (
                          <>
                            {expandableRowConfig
                              .subRowsAccessor(row.original)
                              .map((subRow, idx) => (
                                <TableRow
                                  key={`${row.id}-sub-${idx}`}
                                  className="bg-gray-50"
                                >
                                  <TableCell
                                    colSpan={row.getVisibleCells().length}
                                  >
                                    {expandableRowConfig.renderSubRow(
                                      subRow,
                                      row.original
                                    )}
                                  </TableCell>
                                </TableRow>
                              ))}
                          </>
                        )}
                      </React.Fragment>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell
                        colSpan={memoizedColumns.length}
                        className="h-24 text-center text-gray-500"
                      >
                        <EmptyState
                          isLoading={isLoading}
                          title={noResultsMessage}
                        />
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>

            {!hidePagination && (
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
            )}
          </div>
        </div>
      )}
    </div>
  );
}
