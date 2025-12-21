import React from "react";
import { Plus, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { SmallText, ExtraSmallText } from "@/components/ui/custom/typography";
import { EntityMappingHeaderProps } from "../../types/entity-hierarchy.types";

const EntityMappingHeader: React.FC<EntityMappingHeaderProps> = ({
  level,
  title,
  selectedItemName,
  selectedItemType,
  showAddButton,
  canWrite,
  parentId,
  onAddMapping,
}) => {
  return (
    <div className="border-b border-gray-200 flex-shrink-0">
      {selectedItemName && selectedItemType && (
        <div className="p-3 px-4 border-b border-gray-200 min-h-[60px]">
          <div className="flex flex-col">
            <SmallText>{selectedItemName || <>&nbsp;</>}</SmallText>
            <ExtraSmallText variant="muted">
              {selectedItemType || <>&nbsp;</>}
            </ExtraSmallText>
          </div>
        </div>
      )}

      <div className="flex justify-between items-center p-2.5 px-4 text-sm text-gray-800">
        <SmallText>{title}</SmallText>
        {showAddButton && parentId && onAddMapping && (
          <div className="flex gap-2.5 items-center">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => {
                    if (!canWrite) return;
                    onAddMapping(level, parentId);
                  }}
                >
                  <Plus size={16} />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                {canWrite ? "Add Mapping" : "You don't have permission to add"}
              </TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  size="icon"
                  variant="ghost"
                  className="hidden"
                  onClick={() => {
                    console.log(`Edit ${title} level configuration`);
                  }}
                >
                  <Pencil size={14} />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Edit {title} Configuration</TooltipContent>
            </Tooltip>
          </div>
        )}
      </div>
    </div>
  );
};

export default EntityMappingHeader;
