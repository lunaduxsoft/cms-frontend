import { formatDateTimeToLocal } from "@/utils/shared.utils";
import { ColumnDef } from "@tanstack/react-table";

export const bulkUploadLogsColumns = (): ColumnDef<any>[] => [
  {
    accessorKey: "total",
    header: "Total",
    size: 80,
  },
  {
    accessorKey: "success",
    header: "Success",
    size: 80,
  },
  {
    accessorKey: "failed",
    header: "Failed",
    size: 80,
  },
  {
    accessorKey: "uploaded",
    header: "Uploaded By",
    cell: ({ row }) => {
      const uploaded = row?.original?.uploaded;
      const fullName = [
        uploaded?.first_name,
        uploaded?.middle_name,
        uploaded?.last_name,
      ]
        .filter(Boolean)
        .join(" ");
      return <div>{fullName}</div>;
    },
    size: 150,
  },
  {
    accessorKey: "created_at",
    header: "Created At",
    cell: ({ row }) => (
      <div>{formatDateTimeToLocal(row?.original?.created_at)}</div>
    ),
    size: 150,
  },
];
