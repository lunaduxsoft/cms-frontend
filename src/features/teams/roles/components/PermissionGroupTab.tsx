import React from "react";
import { cn } from "@/lib/utils";
import { PermissionGroupTabProps } from "../types/roles.types";

const PermissionGroupTab: React.FC<PermissionGroupTabProps> = ({
  groups,
  activeTab,
  onTabChange,
}) => {
  return (
    <aside className="flex flex-row overflow-x-auto md:overflow-x-visible md:flex-col gap-1 pr-4 mb-4 md:mb-0 md:border-r md:w-56">
      {groups.map((group) => (
        <button
          key={group.key}
          type="button"
          onClick={() => onTabChange(group.key)}
          className={cn(
            "w-full text-left px-3 py-2 rounded-md text-sm whitespace-nowrap transition-colors duration-200 ease-in-out",
            activeTab === group.key
              ? "bg-primary/10 text-primary"
              : "hover:bg-muted/10 text-muted-foreground"
          )}
        >
          {group.title}
        </button>
      ))}
    </aside>
  );
};

export default PermissionGroupTab;
