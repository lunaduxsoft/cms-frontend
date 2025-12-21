import { ColumnDef } from "@tanstack/react-table";
import { MoreVertical } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useState } from "react";
import StatusBadge from "@/components/ui/custom/status-badge";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { TaskListConfig } from "@/store/workspace_settings/modules/taskListModuleApiSlice";

interface ColumnsProps {
  requestToggleConfirmation: (data: TaskListConfig) => void;
  canWrite: boolean;
}

export const taskListConfigColumns = ({
  requestToggleConfirmation,
  canWrite,
}: ColumnsProps): ColumnDef<TaskListConfig>[] => [
  {
    id: "actions",
    header: () => null,
    cell: ({ row }) => {
      const rowData = row.original;
      const [openDropdown, setOpenDropdown] = useState(false);

      return (
        <div className="flex justify-center">
          {canWrite ? (
            <DropdownMenu open={openDropdown} onOpenChange={setOpenDropdown}>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  className="h-8 w-8 p-0"
                  onClick={() => setOpenDropdown(true)}
                >
                  <span className="sr-only">Open Actions</span>
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem
                  onClick={(e) => {
                    e.stopPropagation();
                    requestToggleConfirmation(rowData);
                  }}
                >
                  Mark as {rowData.is_active ? "Inactive" : "Active"}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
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
    cell: ({ row }) => <div className="text-primary">{row.original.name}</div>,
    size: 200,
  },
  {
    accessorKey: "group",
    header: "Group",
    cell: ({ row }) => row.original.group?.name || "—",
    size: 150,
  },
  {
    accessorKey: "form_type",
    header: "Form Type",
    cell: ({ row }) => row.original.form_type?.name || "—",
    size: 150,
  },
  {
    accessorKey: "form",
    header: "Form Name",
    cell: ({ row }) => row.original.form?.name || "—",
    size: 200,
  },
  {
    accessorKey: "is_active",
    header: "Status",
    cell: ({ row }) => <StatusBadge isActive={row.original.is_active} />,
    size: 100,
  },
];
