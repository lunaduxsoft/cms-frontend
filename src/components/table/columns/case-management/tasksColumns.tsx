import StatusBadge from "@/components/ui/custom/status-badge";
import { formatDateTimeToLocal } from "@/utils/shared.utils";
import { ColumnDef } from "@tanstack/react-table";

export interface Task {
  id: string;
  case_id: string;
  assigned_user?: {
    first_name?: string;
    middle_name?: string;
    last_name?: string;
  };
  form_submission?: Array<{
    id: string;
  }>;
  created?: {
    first_name?: string;
    middle_name?: string | null;
    last_name?: string;
  };
  updated?: {
    first_name?: string;
    middle_name?: string | null;
    last_name?: string;
  } | null;
  created_at?: string;
  status: string;
}

export const tasksColumns = (): ColumnDef<Task>[] => [
  {
    accessorKey: "assigned_user",
    header: "Assigned To",
    cell: ({ row }) => {
      const user = row.original.assigned_user;
      const fullName = user
        ? `${user.first_name || ""} ${user.middle_name || ""} ${
            user.last_name || ""
          }`.trim()
        : "N/A";
      return <div>{fullName}</div>;
    },
  },
  {
    accessorKey: "created",
    header: "Assigned By",
    cell: ({ row }) => {
      const creator = row.original.created;
      const fullName = creator
        ? `${creator.first_name || ""} ${creator.middle_name || ""} ${
            creator.last_name || ""
          }`.trim()
        : "N/A";
      return <div>{fullName}</div>;
    },
  },
  {
    accessorKey: "created_at",
    header: "Created At",
    cell: ({ row }) => {
      return (
        <div>
          {row.original.created_at
            ? formatDateTimeToLocal(row.original.created_at)
            : "N/A"}
        </div>
      );
    },
    size: 220,
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => {
      return <StatusBadge status={row.original.status} />;
    },
    size: 130,
  },
];
