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
import { Entity } from "@/features/entity-hierarchy/types/entity-hierarchy.types";
import StatusBadge from "@/components/ui/custom/status-badge";
interface Props {
  onEdit: (entity: Entity) => void;
  requestToggleConfirmation: (entity: Entity) => void;
  canWrite: boolean;
}

export const entityMasterColumns = ({
  onEdit,
  requestToggleConfirmation,
  canWrite,
}: Props): ColumnDef<Entity>[] => [
  {
    id: "actions",
    header: () => null,
    cell: ({ row }) => {
      const entity = row.original;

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
                <DropdownMenuItem onClick={() => onEdit(entity)}>
                  Edit
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={(e) => {
                    e.stopPropagation();
                    requestToggleConfirmation(entity);
                  }}
                >
                  {entity.is_active ? "Mark as Inactive" : "Mark as Active"}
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
    cell: ({ row }) => (
      <div className="cursor-pointer text-primary">{row.original.name}</div>
    ),
    size: 150,
    minSize: 100,
    maxSize: 150,
  },
  {
    accessorKey: "is_active",
    header: "",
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
