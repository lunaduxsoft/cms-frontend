import { ColumnDef } from "@tanstack/react-table";
import { MoreVertical } from "lucide-react";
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
import StatusBadge from "@/components/ui/custom/status-badge";

interface CaseTemplatesColumnsProps {
  handleUpdate: (template: any) => void;
  requestToggleConfirmation: (template: any) => void;
  canWrite: boolean;
}

export const caseTemplatesColumns = ({
  handleUpdate,
  requestToggleConfirmation,
  canWrite,
}: CaseTemplatesColumnsProps): ColumnDef<any>[] => [
  {
    id: "actions",
    header: () => null,
    cell: ({ row }) => {
      const rowData = row.original;
      return (
        <div
          className="flex justify-center"
          onClick={(e) => e.stopPropagation()}
        >
          {canWrite && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="h-8 w-8 p-0">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => handleUpdate(rowData)}>
                  Update
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => requestToggleConfirmation(rowData)}
                >
                  {rowData.is_active ? "Mark as Inactive" : "Mark as Active"}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
          {!canWrite && (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost" className="h-8 w-8 p-0">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                You don’t have permission to perform actions
              </TooltipContent>
            </Tooltip>
          )}
        </div>
      );
    },
    size: 40,
    minSize: 40,
    maxSize: 40,
    enableResizing: false,
  },
  {
    accessorKey: "name",
    header: "Name",
    cell: ({ row }) => {
      return <div className="capitalize text-primary">{row.original.name}</div>;
    },
    size: 400,
    enableSorting: false,
  },
  {
    accessorKey: "description",
    header: "description",
    cell: ({ row }) => {
      const subject = row.getValue("description") as string;
      return (
        <div className="max-w-[300px] truncate" title={subject}>
          {subject}
        </div>
      );
    },
    size: 400,
    enableSorting: false,
  },
  {
    accessorKey: "is_active",
    header: "Status",
    cell: ({ row }) => {
      const status = row.getValue("is_active") as boolean;
      return <StatusBadge isActive={status} />;
    },
    size: 100,
    minSize: 100,
    maxSize: 120,
    enableSorting: false,
  },
];
