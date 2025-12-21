import { ColumnDef } from "@tanstack/react-table";
import { Eye, MoreVertical } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { UserEntityMappingItem } from "@/store/workspace_settings/team/userEntityApiSlice";
import { formatDateTimeToLocal } from "@/utils/shared.utils";

export const userEntityColumns = (
  handleDeleteClick: (id: string) => void
): ColumnDef<UserEntityMappingItem>[] => [
  {
    id: "actions",
    cell: ({ row }) => {
      const mappingId = row.original.id;
      return (
        <div className="flex justify-center">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0">
                <span className="sr-only">Open menu</span>
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem
                className="text-destructive"
                onClick={(e) => {
                  e.stopPropagation();
                  handleDeleteClick(mappingId);
                }}
              >
                Delete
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
    accessorKey: "user_entity_mapping",
    header: "Mapped Entities",
    cell: ({ row }) => {
      const mappings = row.original.user_entity_mapping;
      if (!mappings || mappings.length === 0) return "N/A";

      const displayText = mappings
        .map((m) => `${m.entity.name} (${m.level_hierarchy.name})`)
        .join(", ");

      const maxLength = 80;

      if (displayText.length > maxLength) {
        const truncatedText = `${displayText.substring(0, maxLength)}…`;
        return (
          <div className="flex items-center justify-between">
            <span className="truncate">{truncatedText}</span>
            <TooltipProvider delayDuration={100}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-8 w-8">
                    <Eye className="h-4 w-4 text-slate-500" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent className="max-w-sm" side="top">
                  <p>{displayText}</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        );
      }

      return <div>{displayText}</div>;
    },
    size: 500,
    minSize: 500,
    maxSize: 500,
    enableResizing: true,
  },
  {
    accessorKey: "created_at",
    header: "Date Created",
    cell: ({ row }) => {
      const date = row.original.created_at;
      return <div>{formatDateTimeToLocal(date)}</div>;
    },
    size: 150,
    minSize: 150,
    maxSize: 150,
    enableResizing: false,
  },
];
