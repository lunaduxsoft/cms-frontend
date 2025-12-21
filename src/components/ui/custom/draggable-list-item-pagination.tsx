import React from "react";
import {
  ChevronsLeft,
  ChevronLeft,
  ChevronRight,
  ChevronsRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SmallText } from "./typography";

interface DraggableListItemPaginationProps {
  totalRecords: number;
  pagination: { pageIndex: number; pageSize: number };
  pageCount: number;
  isSubmitting: boolean;
  onPaginationChange: React.Dispatch<
    React.SetStateAction<{ pageIndex: number; pageSize: number }>
  >;
  mainClassName?: string;
}

const DraggableListItemPagination: React.FC<
  DraggableListItemPaginationProps
> = ({
  totalRecords,
  pagination,
  pageCount,
  isSubmitting,
  onPaginationChange,
  mainClassName = "",
}) => {
  return (
    <div
      className={`w-full flex items-center justify-between space-x-2 p-2 border-y bg-white ${mainClassName}`}
    >
      <div>
        <SmallText>
          Count: <span className="text-primary">{totalRecords}</span>
        </SmallText>{" "}
      </div>
      <div className="flex items-center space-x-2">
        <SmallText variant="muted">Rows per page</SmallText>
        <Select
          value={`${pagination.pageSize}`}
          onValueChange={(value) => {
            onPaginationChange({
              pageIndex: 0,
              pageSize: Number(value),
            });
          }}
        >
          <SelectTrigger className="h-8 w-[70px]">
            <SelectValue placeholder={pagination.pageSize} />
          </SelectTrigger>
          <SelectContent side="top">
            {[5, 10, 20, 50, 100].map((pageSize) => (
              <SelectItem key={pageSize} value={`${pageSize}`}>
                {pageSize}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="flex items-center space-x-6 lg:space-x-2">
        <div className="flex w-[100px] items-center justify-center">
          <SmallText variant="muted">
            Page {pagination.pageIndex + 1} of {pageCount > 0 ? pageCount : 1}
          </SmallText>{" "}
        </div>
        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            className="hidden h-8 w-8 p-0 lg:flex"
            onClick={() =>
              onPaginationChange({
                pageIndex: 0,
                pageSize: pagination.pageSize,
              })
            }
            disabled={pagination.pageIndex === 0 || isSubmitting}
            aria-label="Go to first page"
          >
            <ChevronsLeft className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            className="h-8 w-8 p-0"
            onClick={() =>
              onPaginationChange({
                pageIndex: pagination.pageIndex - 1,
                pageSize: pagination.pageSize,
              })
            }
            disabled={pagination.pageIndex === 0 || isSubmitting}
            aria-label="Go to previous page"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            className="h-8 w-8 p-0"
            onClick={() =>
              onPaginationChange({
                pageIndex: pagination.pageIndex + 1,
                pageSize: pagination.pageSize,
              })
            }
            disabled={
              pageCount <= 0 ||
              pagination.pageIndex >= pageCount - 1 ||
              isSubmitting
            }
            aria-label="Go to next page"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            className="hidden h-8 w-8 p-0 lg:flex"
            onClick={() =>
              onPaginationChange({
                pageIndex: pageCount - 1,
                pageSize: pagination.pageSize,
              })
            }
            disabled={
              pageCount <= 0 ||
              pagination.pageIndex >= pageCount - 1 ||
              isSubmitting
            }
            aria-label="Go to last page"
          >
            <ChevronsRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
};

export default DraggableListItemPagination;
