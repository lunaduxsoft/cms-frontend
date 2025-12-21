import { ColumnDef } from "@tanstack/react-table";
import { format } from "date-fns";

interface Notice {
  id: string;
  notice_type: {
    id: string;
    name: string;
  };
  notice_channel: {
    id: string;
    name: string;
  };
  issued_at: string;
  due_date: string;
  created_at: string;
  updated_at: string;
  created: {
    first_name: string;
    middle_name: string;
    last_name: string;
  };
  remarks?: string;
  attachments?: { id: string; file_name: string; url: string }[];
}

interface NoticeColumnsProps {
  viewAttachments: (id: string) => void;
  onRowClick?: (notice: Notice) => void;
}

export const noticeColumns = ({
  onRowClick,
}: NoticeColumnsProps): ColumnDef<Notice>[] => [
  {
    accessorKey: "notice_type.name",
    header: "Notice Type",
    cell: ({ row }) => (
      <div
        className="cursor-pointer text-primary"
        onClick={(e) => {
          e.stopPropagation();
          if (onRowClick) onRowClick(row.original);
        }}
      >
        {row.original.notice_type.name}
      </div>
    ),
    size: 150,
    minSize: 100,
    maxSize: 200,
  },
  {
    accessorKey: "notice_channel.name",
    header: "Notice Channel",
    cell: ({ row }) => <div>{row.original.notice_channel.name}</div>,
    size: 150,
    minSize: 100,
    maxSize: 200,
  },
  {
    accessorKey: "issued_at",
    header: "Issue Date",
    cell: ({ row }) => {
      const date = row.original.issued_at;
      return date ? format(new Date(date), "dd/MM/yy") : "-";
    },
    size: 150,
    minSize: 100,
    maxSize: 150,
    enableSorting: true,
  },
  {
    accessorKey: "due_date",
    header: "Due Date",
    cell: ({ row }) => {
      const date = row.original.due_date;
      return date ? format(new Date(date), "dd/MM/yy") : "-";
    },
    size: 150,
    minSize: 100,
    maxSize: 150,
    enableSorting: true,
  },
  // {
  //   accessorKey: "attachments",
  //   header: "Attachments",
  //   cell: ({ row }) => {
  //     return (
  //       <div
  //         onClick={() => viewAttachments(row.original.id)}
  //         className="cursor-pointer text-sm flex items-center gap-2 transition-colors duration-150"
  //         role="button"
  //         tabIndex={0}
  //         onKeyDown={(e) => {
  //           if (e.key === "Enter" || e.key === " ") {
  //             viewAttachments(row.original.id);
  //           }
  //         }}
  //         aria-label="View attachments"
  //       >
  //         View <Paperclip size={16} />
  //       </div>
  //     );
  //   },
  //   size: 120,
  //   minSize: 100,
  //   maxSize: 150,
  //   enableSorting: true,
  // },
  {
    accessorKey: "created_at",
    header: "Created At",
    cell: ({ row }) => {
      const date = row.original.created_at;
      return date ? format(new Date(date), "dd/MM/yy") : "-";
    },
    size: 150,
    minSize: 100,
    maxSize: 150,
    enableSorting: true,
  },
  {
    accessorKey: "updated_at",
    header: "Updated At",
    cell: ({ row }) => {
      const date = row.original.updated_at;
      return date ? format(new Date(date), "dd/MM/yy") : "-";
    },
    size: 150,
    minSize: 100,
    maxSize: 150,
    enableSorting: true,
  },
  {
    accessorKey: "created.first_name",
    header: "Created By",
    cell: ({ row }) => {
      const { first_name, middle_name, last_name } = row.original.created;
      return `${first_name} ${middle_name || ""} ${last_name || ""}`.trim();
    },
    size: 150,
    minSize: 100,
    maxSize: 200,
    enableSorting: true,
  },
];
