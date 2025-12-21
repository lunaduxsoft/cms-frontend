import { ColumnDef } from "@tanstack/react-table";
import { parseISO } from "date-fns";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import StatusBadge from "@/components/ui/custom/status-badge";
import { formatDateTimeToLocal } from "@/utils/shared.utils";
import columnIcons from "@/utils/columns-icons";

interface SubmissionData {
  id: string;
  request_id: string;
  request_type: string;
  submitted_by: string;
  current_approver: string;
  submitted_date: string;
  status: string;
}

export const submissionsColumns: ColumnDef<SubmissionData>[] = [
  {
    accessorKey: "request_id",
    header: ({ column }) => (
      <Button
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        className="p-0 hover:bg-transparent font-normal"
      >
        <div className="flex items-center gap-1">
          {columnIcons["request_id"] ?? null}
          <span>Request ID</span>
        </div>
      </Button>
    ),
    cell: ({ row }) => {
      const id = row.getValue("request_id") as string;
      return <span className="text-primary">{id}</span>;
    },
    size: 120,
    enableSorting: false,
  },
  {
    accessorKey: "form_type",
    header: ({ column }) => (
      <Button
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        className="p-0 hover:bg-transparent font-normal"
      >
        <div className="flex items-center gap-1">
          {columnIcons["request_type"] ?? null}
          <span>Request Type</span>
        </div>
      </Button>
    ),
    cell: ({ row }) => {
      const formType = row.getValue("form_type") as {
        id?: string;
        name?: string;
      };

      return (
        <div className="truncate max-w-[140px]">{formType?.name || "-"}</div>
      );
    },
    size: 160,
    enableSorting: false,
  },

  {
    accessorKey: "created",
    header: ({ column }) => (
      <Button
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        className="p-0 hover:bg-transparent font-normal"
      >
        <div className="flex items-center gap-1">
          {columnIcons["submitted_by"] ?? null}
          <span>Submitted By</span>
        </div>
      </Button>
    ),
    cell: ({ row }) => {
      const created = row.getValue("created") as {
        first_name?: string;
        middle_name?: string;
        last_name?: string;
      };

      if (!created) return <div>-</div>;

      const fullName = [
        created.first_name,
        created.middle_name,
        created.last_name,
      ]
        .filter(Boolean)
        .join(" ");

      return <div className="truncate max-w-[180px]">{fullName}</div>;
    },
    size: 200,
  },

  {
    accessorKey: "current_approver",
    header: ({ column }) => (
      <Button
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        className="p-0 hover:bg-transparent font-normal"
      >
        <div className="flex items-center gap-1">
          {columnIcons["current_approver"] ?? null}
          <span>Current Approver</span>
        </div>
      </Button>
    ),
    cell: ({ row }) => {
      const approver = row.getValue("current_approver") as string;
      return (
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <span>{approver || "-"}</span>
            </TooltipTrigger>
            <TooltipContent>{approver}</TooltipContent>
          </Tooltip>
        </TooltipProvider>
      );
    },
    size: 200,
    enableSorting: false,
  },
  {
    accessorKey: "created_at",
    header: ({ column }) => (
      <Button
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        className="p-0 hover:bg-transparent font-normal"
      >
        <div className="flex items-center gap-1">
          {columnIcons["created_at"] ?? null}
          <span>Created At</span>
        </div>
      </Button>
    ),
    cell: ({ row }) => {
      const date = row.getValue("created_at") as string;
      const formatted = date ? formatDateTimeToLocal(date) : "-";
      return <div>{formatted}</div>;
    },
    sortingFn: (rowA, rowB, columnId) => {
      const dateA = parseISO(rowA.getValue(columnId) as string).getTime();
      const dateB = parseISO(rowB.getValue(columnId) as string).getTime();
      return dateA - dateB;
    },
    size: 200,
    enableSorting: false,
  },
  {
    accessorKey: "status",
    header: ({ column }) => (
      <Button
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        className="p-0 hover:bg-transparent font-normal"
      >
        <div className="flex items-center gap-1">
          {columnIcons["status"] ?? null}
          <span>Status</span>
        </div>
      </Button>
    ),
    cell: ({ row }) => {
      const status = (row.getValue("status") as string)?.toLowerCase();
      return <StatusBadge status={status} />;
    },
    size: 150,
    enableSorting: false,
  },
];
