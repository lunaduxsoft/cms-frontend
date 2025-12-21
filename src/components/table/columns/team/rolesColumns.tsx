import { ColumnDef } from "@tanstack/react-table";
import { MoreVertical } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import StatusBadge from "@/components/ui/custom/status-badge";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Role } from "@/features/teams/roles/types/roles.types";

interface RoleColumnsProps {
  requestToggleConfirmation: (data: Role) => void;
  canWrite: boolean;
}

export const rolesColumns = ({
  requestToggleConfirmation,
  canWrite,
}: RoleColumnsProps): ColumnDef<Role>[] => [
  {
    id: "actions",
    header: () => null,
    cell: ({ row }) => {
      const rowData = row.original;

      return (
        <div className="flex justify-center">
          {canWrite ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="h-8 w-8 p-0">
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
    size: 150,
    minSize: 100,
    maxSize: 150,
  },
  {
    accessorKey: "description",
    header: "Description",
    cell: ({ row }) => (
      <div className="text-sm text-muted">
        {row.original.description || "N/A"}
      </div>
    ),
    size: 150,
    minSize: 100,
    maxSize: 150,
  },
  {
    accessorKey: "is_active",
    header: "Status",
    cell: ({ row }) => {
      const status = row.getValue("is_active") as boolean;
      return <StatusBadge isActive={status} />;
    },
    size: 110,
    minSize: 100,
    maxSize: 120,
    enableSorting: false,
  },
];
