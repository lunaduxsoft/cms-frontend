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
import { Plus, Columns, SlidersHorizontal, ChevronsUpDown } from "lucide-react";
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
import Pagination from "../ui/custom/pagination";
import { ExpandableSearchBar } from "../ui/custom/expandable-searchbar";
import SheetPagination from "../ui/custom/sheet-pagination";

export function EntityHierarchyDataTable<TData, TValue>({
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
    showSorting = true,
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
    showHeaderTopBorder = true,
    showHeaderBottomBorder = true,
    tableOffset = 150,
    shrinkPagination,
  } = displayConfig;

  const { hideTopbar, hidePagination } = visibilityConfig;
  const headerShadowParts: string[] = [];
  if (showHeaderTopBorder) {
    headerShadowParts.push("inset_0_1px_0_rgba(0,0,0,0.08)");
  }
  if (showHeaderBottomBorder) {
    headerShadowParts.push("inset_0_-1px_0_rgba(0,0,0,0.08)");
  }
  const headerShadow =
    headerShadowParts.length > 0
      ? `shadow-[${headerShadowParts.join(",")}]`
      : "";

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

  const handleSearchChange = (value: string) => {
    onSearchChange?.(value);
  };

  const memoizedColumns = useMemo(() => columns, [columns]);

  return (
    <div
      className={cn("w-full h-full flex flex-col bg-white relative", mainClass)}
    >
      {!hideTopbar && (
        <div className="flex justify-between items-center p-3 px-0 border-t flex-shrink-0">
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
            <Table className="min-w-full">
              <TableHeader
                className={cn("sticky top-0 bg-white z-0", headerShadow)}
              >
                {table.getHeaderGroups().map((headerGroup) => (
                  <TableRow
                    key={headerGroup.id}
                    className="border-y border-gray-200"
                  >
                    {headerGroup.headers.map((header) => (
                      <TableHead
                        key={header.id}
                        className="px-4 py-2.5 text-left text-sm font-normal text-muted capitalize"
                        style={{
                          width:
                            header.getSize() !== 150
                              ? header.getSize()
                              : undefined,
                        }}
                        colSpan={header.colSpan}
                      >
                        {header.isPlaceholder ? null : (
                          <div
                            className={cn(
                              "flex items-center font-normal gap-1",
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
                      onClick={() => onRowClick?.(row.original)}
                      className={`duration-150 hover:bg-gray-50 ${
                        onRowClick ? "cursor-pointer" : ""
                      }`}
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

          {!hidePagination && !shrinkPagination && (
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
              mainClassName="border-b-0"
            />
          )}

          {!hidePagination && shrinkPagination && (
            <SheetPagination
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
              mainClassName="border-b-0"
              shrink={true}
            />
          )}
        </div>
      </div>
    </div>
  );
}
