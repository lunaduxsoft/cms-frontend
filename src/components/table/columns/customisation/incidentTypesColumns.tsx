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
import { Checkbox } from "@/components/ui/checkbox";
import StatusBadge from "@/components/ui/custom/status-badge";

interface ColumnsProps {
  handleUpdate: (data: any, view?: boolean) => void;
  requestToggleConfirmation: (data: any) => void;
}

export const incidentTypesColumns = ({
  handleUpdate,
  requestToggleConfirmation,
}: ColumnsProps): ColumnDef<any>[] => [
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
              <DropdownMenuItem
                onClick={() => requestToggleConfirmation(rowData)}
              >
                Mark as {rowData.isActive ? "Inactive" : "Active"}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      );
    },
    size: 40,
    minSize: 40,
    maxSize: 40,
    enableResizing: false,
  },
  {
    id: "select",
    header: ({ table }) => (
      <Checkbox
        checked={table.getIsAllRowsSelected()}
        onCheckedChange={(value) => table.toggleAllRowsSelected(Boolean(value))}
        aria-label="Select all"
      />
    ),
    cell: ({ row }) => (
      <Checkbox
        checked={row.getIsSelected()}
        onCheckedChange={(value) => row.toggleSelected(Boolean(value))}
        aria-label="Select row"
      />
    ),
    size: 40,
    minSize: 40,
    maxSize: 40,
    enableSorting: false,
  },
  {
    accessorKey: "name",
    header: "Incident Name",
    cell: ({ row }) => (
      <div
        className="text-primary cursor-pointer hover:underline"
        onClick={() => handleUpdate(row.original)}
      >
        {row.original.name}
      </div>
    ),
    size: 150,
    minSize: 100,
    maxSize: 150,
  },
  {
    accessorKey: "description",
    header: "Incident Description",
    size: 350,
  },
  {
    accessorKey: "isActive",
    header: "Status",
    cell: ({ row }) => {
      const status = row.getValue("isActive") as boolean;
      return <StatusBadge isActive={status} />;
    },
    size: 100,
    minSize: 100,
    maxSize: 120,
    enableSorting: false,
  },
];
