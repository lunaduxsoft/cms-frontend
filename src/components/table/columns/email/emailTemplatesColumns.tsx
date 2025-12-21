import { ColumnDef } from "@tanstack/react-table";
import { MoreVertical, Edit, ToggleLeft, ToggleRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { EmailTemplate } from "@/store/workspace_settings/email/emailTemplatesApiSlice";
import StatusBadge from "@/components/ui/custom/status-badge";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface EmailTemplatesColumnsProps {
  handleUpdate: (template: EmailTemplate) => void;
  requestToggleConfirmation: (template: EmailTemplate) => void;
  canWrite: boolean;
}

export const emailTemplatesColumns = ({
  handleUpdate,
  requestToggleConfirmation,
  canWrite,
}: EmailTemplatesColumnsProps): ColumnDef<EmailTemplate>[] => [
  {
    id: "actions",
    header: () => null,
    cell: ({ row }) => {
      const rowData = row.original;
      return (
        <>
          {canWrite && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="h-8 w-8 p-0">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => handleUpdate(rowData)}>
                  <Edit className="mr-2 h-4 w-4" />
                  Update
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => requestToggleConfirmation(rowData)}
                >
                  {rowData.is_active ? (
                    <ToggleLeft className="mr-2 h-4 w-4" />
                  ) : (
                    <ToggleRight className="mr-2 h-4 w-4" />
                  )}
                  {rowData.is_active ? "Inactive" : "Active"}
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
        </>
      );
    },
    size: 40,
    minSize: 40,
    maxSize: 40,
    enableResizing: false,
  },
  {
    accessorKey: "template_type",
    header: "Template Type",
    cell: ({ row }) => {
      const templateType = row.getValue("template_type") as string;
      return (
        <div className="capitalize text-primary">
          {" "}
          {templateType.replace(/_/g, " ").toLowerCase()}
        </div>
      );
    },
    size: 150,
    enableSorting: false,
  },
  {
    accessorKey: "subject",
    header: "Subject",
    cell: ({ row }) => {
      const subject = row.getValue("subject") as string;
      return (
        <div className="max-w-[300px] truncate" title={subject}>
          {subject}
        </div>
      );
    },
    size: 400,
    enableSorting: false,
  },
  {
    accessorKey: "is_active",
    header: "Status",
    cell: ({ row }) => {
      const status = row.getValue("is_active") as boolean;
      return <StatusBadge isActive={status} />;
    },
    size: 150,
    minSize: 100,
    maxSize: 120,
    enableSorting: false,
  },
];
