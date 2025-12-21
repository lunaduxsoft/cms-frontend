import { ColumnDef } from "@tanstack/react-table";
import { formatDateTimeToLocal } from "@/utils/shared.utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { MoreVertical } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface ColumnsProps {
  handleUpdate: (data: any) => void;
  handleDelete: (data: any) => void;
  canWrite: boolean;
}
export const submissionValidationColumns = ({
  handleUpdate,
  handleDelete,
  canWrite,
}: ColumnsProps): ColumnDef<any>[] => [
  {
    id: "actions",
    header: () => null,
    cell: ({ row }) => (
      <div className="flex justify-center">
        {canWrite ? (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => handleDelete(row.original.id)}>
                Delete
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
    ),
  },
  {
    accessorKey: "form_field.name",
    header: "Field",
    cell: ({ row }) => (
      <div
        className="cursor-pointer hover:underline text-primary"
        onClick={() => handleUpdate(row.original)}
      >
        {row.original.form_field?.name}
      </div>
    ),
  },
  {
    accessorKey: "created",
    header: "Created By",
    cell: ({ row }) => {
      const c = row.original.created;
      const full = [c.first_name, c.middle_name, c.last_name]
        .filter(Boolean)
        .join(" ");
      return full;
    },
  },
  {
    accessorKey: "updated_at",
    header: "Updated At",
    cell: ({ row }) => formatDateTimeToLocal(row.original.updated_at),
  },
];
