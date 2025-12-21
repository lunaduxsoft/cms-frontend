import { useState, useMemo } from "react";
import {
  flexRender,
  getCoreRowModel,
  useReactTable,
  getSortedRowModel,
  getPaginationRowModel,
  VisibilityState,
  SortingState,
} from "@tanstack/react-table";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { ChevronsUpDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { DataTableProps } from "@/data/interfaces/data-table.interface";
import EmptyState from "@/components/ui/custom/empty-state";
import Pagination from "@/components/ui/custom/pagination";

interface TatExtensionDataTableProps<TData, TValue>
  extends DataTableProps<TData, TValue> {}

export function TatExtensionDataTable<TData, TValue>({
  data,
  columnConfig,
  paginationConfig,
  isLoading,
}: TatExtensionDataTableProps<TData, TValue>) {
  const { columns, columnVisibility: initialColumnVisibility } = columnConfig;
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>(
    initialColumnVisibility || {}
  );

  const table = useReactTable({
    data,
    columns,
    state: {
      sorting,
      columnVisibility,
      pagination: paginationConfig?.pagination,
    },
    onSortingChange: setSorting,
    onColumnVisibilityChange: setColumnVisibility,
    onPaginationChange: paginationConfig?.onPaginationChange,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    manualPagination: true,
    pageCount: paginationConfig?.pageCount ?? -1,
  });

  const memoizedColumns = useMemo(() => columns, [columns]);
  const tableRowCount = table.getRowModel().rows.length;

  return (
    <div className="flex h-full w-full flex-col bg-white">
      <div className="h-full relative overflow-auto">
        {isLoading && (
          <div className="absolute inset-0 z-20 flex flex-col space-y-3 bg-white/70 p-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-8 w-full" />
            ))}
          </div>
        )}
        <Table className="min-w-full">
          <TableHeader className="sticky top-0 z-10 bg-white shadow-[inset_0_-1px_0_rgba(0,0,0,0.08)]">
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id} className="border-b-0">
                {headerGroup.headers.map((header) => (
                  <TableHead
                    key={header.id}
                    className="px-4 py-2.5 text-left text-sm font-normal text-muted-foreground"
                    style={{ width: header.getSize() }}
                  >
                    {header.isPlaceholder ? null : (
                      <div
                        className={cn(
                          "flex items-center gap-1",
                          header.column.getCanSort() &&
                            "cursor-pointer select-none"
                        )}
                        onClick={header.column.getToggleSortingHandler()}
                      >
                        {flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                        {header.column.getCanSort() && (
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
          <TableBody className="divide-y divide-gray-200">
            {tableRowCount > 0 ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && "selected"}
                  className="duration-150 hover:bg-gray-50"
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell
                      key={cell.id}
                      className="overflow-hidden text-ellipsis whitespace-nowrap px-4 py-2.5 text-sm text-gray-700"
                      style={{ maxWidth: cell.column.getSize() }}
                      title={String(cell.getValue())}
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
                  className="h-24 text-center"
                >
                  <EmptyState isLoading={isLoading} title="No Data Found" />
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <Pagination
        totalRecords={paginationConfig?.totalRecords ?? 0}
        pagination={{
          pageIndex: table.getState().pagination.pageIndex,
          pageSize: table.getState().pagination.pageSize,
        }}
        pageCount={table.getPageCount()}
        isSubmitting={isLoading}
        onPaginationChange={paginationConfig?.onPaginationChange ?? (() => {})}
      />
    </div>
  );
}
