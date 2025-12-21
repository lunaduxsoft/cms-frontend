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

export const copydownColumns = ({
  handleUpdate,
  handleDelete,
  canWrite,
}: ColumnsProps): ColumnDef<any>[] => [
  {
    id: "actions",
    header: () => null,
    cell: ({ row }) => {
      return (
        <div className="flex justify-center">
          {canWrite && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="h-8 w-8 p-0">
                  <span className="sr-only">Open menu</span>
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => handleDelete(row.original.id)}>
                  Delete{" "}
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
    accessorKey: "copy_form_field.name",
    header: "Copy From Field",
    cell: ({ row }) => (
      <div
        className="cursor-pointer hover:underline text-primary"
        onClick={() => handleUpdate(row.original)}
      >
        {row.original.copy_from_field.name}
      </div>
    ),
    size: 150,
    minSize: 100,
    maxSize: 150,
    enableSorting: false,
  },
  {
    accessorKey: "copy_to_field.name",
    header: "Copy To",
    cell: ({ row }) => (
      <div className="" onClick={() => handleUpdate(row.original)}>
        {row.original.copy_to_field.name}
      </div>
    ),
    size: 150,
    minSize: 100,
    maxSize: 150,
    enableSorting: false,
  },
  {
    accessorKey: "created",
    header: "Created By",
    cell: ({ row }) => {
      const { first_name, middle_name, last_name } = row.original.created;
      const fullName = [first_name, middle_name, last_name]
        .filter(Boolean)
        .join(" ");
      return <div>{fullName}</div>;
    },
    size: 150,
    minSize: 100,
    maxSize: 150,
    enableSorting: false,
  },
  {
    accessorKey: "updated_at",
    header: "Updated At",
    cell: ({ row }) => (
      <div>{formatDateTimeToLocal(row.original.updated_at)}</div>
    ),
    size: 150,
    minSize: 100,
    maxSize: 150,
    enableSorting: false,
  },
];
