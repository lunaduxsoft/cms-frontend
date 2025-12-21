import { ColumnDef } from "@tanstack/react-table";
import { MoreVertical } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useState } from "react";
import StatusBadge from "@/components/ui/custom/status-badge";

type Data = {
  id: any;
  name: string;
  code: string;
  status: string;
};

export const masterListColumns = (
  handleUpdate: (data: any) => void
): ColumnDef<Data>[] => [
  {
    id: "actions",
    header: () => null,
    cell: ({ row }) => {
      const rowData = row.original;
      const [openDropdown, setOpenDropdown] = useState(false);

      return (
        <div className="flex justify-center">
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
              <DropdownMenuLabel>Actions</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => handleUpdate(rowData)}>
                Update
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      );
    },
    size: 100,
    minSize: 80,
    maxSize: 120,
    enableResizing: false,
  },
  {
    accessorKey: "name",
    header: "Name",
    cell: ({ row }) => (
      <div className="cursor-pointer hover:underline">{row.original.name}</div>
    ),
    size: 150,
    minSize: 100,
    maxSize: 150,
  },
  {
    accessorKey: "description",
    header: "Description",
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
    size: 100,
    minSize: 100,
    maxSize: 120,
    enableSorting: false,
  },
];
