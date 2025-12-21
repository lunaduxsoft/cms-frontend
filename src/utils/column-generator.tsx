import { ColumnDef } from "@tanstack/react-table";
import { MoreVertical, Eye } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { SmallText } from "@/components/ui/custom/typography";
import StatusBadge from "@/components/ui/custom/status-badge";

export interface ColumnConfig {
  accessorKey: string;
  header: string;
  size?: number;
  isPrimary?: boolean;
  isStatus?: boolean;
  isDate?: boolean;
}

interface GenerateColumnsProps {
  columnConfigs: ColumnConfig[];
  handleUpdate?: (data: any, viewMode?: boolean) => void;
  requestToggleConfirmation?: (data: any) => void;
  canWrite?: boolean;
  includeActions?: boolean;
}

export const generateColumns = ({
  columnConfigs,
  handleUpdate,
  requestToggleConfirmation,
  canWrite,
  includeActions = true,
}: GenerateColumnsProps): ColumnDef<any>[] => {
  const columns: ColumnDef<any>[] = [];

  if (includeActions) {
    columns.push({
      id: "actions",
      header: () => null,
      cell: ({ row }) => {
        const rowData = row.original;

        if (!handleUpdate && !requestToggleConfirmation) return null;

        if (canWrite) {
          return (
            <div className="flex justify-center">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="h-8 w-8 p-0">
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  {handleUpdate && (
                    <DropdownMenuItem onClick={() => handleUpdate(rowData)}>
                      Edit
                    </DropdownMenuItem>
                  )}
                  {requestToggleConfirmation && (
                    <DropdownMenuItem
                      onClick={() => requestToggleConfirmation(rowData)}
                    >
                      Mark as {rowData.is_active ? "Inactive" : "Active"}
                    </DropdownMenuItem>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          );
        }

        return (
          <div className="flex justify-center">
            <Tooltip>
              <TooltipTrigger asChild>
                <div>
                  <Button variant="ghost" className="h-8 w-8 p-0" disabled>
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </div>
              </TooltipTrigger>
              <TooltipContent>
                <p>You don’t have permission to perform actions</p>
              </TooltipContent>
            </Tooltip>
          </div>
        );
      },
      size: 40,
      enableResizing: false,
    });
  }

  columnConfigs.forEach((config) => {
    const col: ColumnDef<any> = {
      accessorKey: config.accessorKey,
      header: config.header,
      size: config.size,
      cell: ({ row }) => {
        const value = row.getValue(config.accessorKey) as any;

        if (config.isPrimary && handleUpdate) {
          return (
            <div
              className="cursor-pointer hover:underline text-primary"
              onClick={() => handleUpdate(row.original, true)}
            >
              {value}
            </div>
          );
        }

        if (config.isStatus) {
          return <StatusBadge isActive={value as boolean} />;
        }

        if (config.isDate) {
          return value ? new Date(value).toLocaleDateString() : "-";
        }

        if (typeof value === "string" && value.length > 100) {
          return <LongTextPreview value={value} title={config.header} />;
        }

        return value ?? "-";
      },
    };
    columns.push(col);
  });

  return columns;
};

const LongTextPreview = ({
  value,
  title,
}: {
  value: string;
  title: string;
}) => {
  const [open, setOpen] = useState(false);
  return (
    <>
      <div className="flex items-center gap-2">
        <span className="truncate max-w-[250px]">{value.slice(0, 100)}...</span>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setOpen(true)}
          className="h-6 w-6"
        >
          <Eye className="h-4 w-4 text-gray-600" />
        </Button>
      </div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[80vh] max-w-2xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{title}</DialogTitle>
          </DialogHeader>
          <div className="whitespace-pre-wrap break-words p-4 pt-0">
            <SmallText>{value}</SmallText>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};
