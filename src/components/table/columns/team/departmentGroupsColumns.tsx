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

interface groupColumnsProps {
  requestToggleConfirmation: (data: any) => void;
  canWrite: boolean;
}

export const departmentGroupColumns = ({
  requestToggleConfirmation,
  canWrite,
}: groupColumnsProps): ColumnDef<any>[] => [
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
    cell: ({ row }) => (
      <div className="text-primary" title={row.original.name}>
        {row.original.name}
      </div>
    ),
    size: 150,
  },
  {
    accessorKey: "description",
    header: "Description",
    cell: ({ row }) => {
      const fullDescription = String(row.getValue("description") || "");
      const words = fullDescription.split(" ");
      const needsTruncation = words.length > 10;
      const truncatedDescription = needsTruncation
        ? `${words.slice(0, 5).join(" ")}…`
        : fullDescription;

      return <div title={fullDescription}>{truncatedDescription}</div>;
    },
    size: 250,
    minSize: 200,
    maxSize: 300,
    enableSorting: true,
  },
  {
    accessorKey: "head",
    header: "Head",
    cell: ({ row }) => {
      const firstName = row.original?.group_head?.first_name;
      const middleName = row.original?.group_head?.middle_name;
      const lastName = row.original?.group_head?.last_name;

      const fullName = [firstName, middleName, lastName]
        .filter(Boolean)
        .join(" ");

      return <div title={fullName || "N/A"}>{fullName || "N/A"}</div>;
    },
    size: 200,
    minSize: 150,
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
    enableSorting: true,
  },
];
