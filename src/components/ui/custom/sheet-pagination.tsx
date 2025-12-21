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

interface SheetPaginationProps {
  totalRecords: number;
  pagination: { pageIndex: number; pageSize: number };
  pageCount: number;
  isSubmitting?: boolean;
  onPaginationChange: (value: { pageIndex: number; pageSize: number }) => void;
  mainClassName?: string;
  shrink?: boolean;
}

const SheetPagination: React.FC<SheetPaginationProps> = ({
  totalRecords,
  pagination,
  pageCount,
  isSubmitting = false,
  onPaginationChange,
  mainClassName = "",
  shrink,
}) => {
  return (
    <div
      className={`w-full bg-white border-t p-2 px-4 space-y-2 ${mainClassName}`}
    >
      <div className="flex items-center justify-between">
        <SmallText variant="muted">
          Count: <span className="text-primary">{totalRecords}</span>
        </SmallText>

        <SmallText variant="muted">
          Page {pagination.pageIndex + 1} of {pageCount > 0 ? pageCount : 1}
        </SmallText>
      </div>
      <div
        className={`flex  ${
          shrink ? "flex-col w-full gap-2" : "justify-between items-center"
        }`}
      >
        <div
          className={`flex items-center space-x-2 ${
            shrink && "justify-between"
          }`}
        >
          <SmallText variant="muted">Rows per page</SmallText>

          <Select
            value={`${pagination.pageSize}`}
            onValueChange={(value) =>
              onPaginationChange({ pageIndex: 0, pageSize: Number(value) })
            }
          >
            <SelectTrigger className="h-8 w-[80px]">
              <SelectValue />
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

        <div
          className={`flex items-center space-x-2 ${
            shrink && "justify-between"
          }`}
        >
          <Button
            variant="outline"
            className="h-8 w-8 p-0"
            onClick={() =>
              onPaginationChange({
                pageIndex: 0,
                pageSize: pagination.pageSize,
              })
            }
            disabled={pagination.pageIndex === 0 || isSubmitting}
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
          >
            <ChevronRight className="h-4 w-4" />
          </Button>

          <Button
            variant="outline"
            className="h-8 w-8 p-0"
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
          >
            <ChevronsRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
};

export default SheetPagination;
