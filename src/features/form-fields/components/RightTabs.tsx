import React from "react";
import TabButton from "@/components/ui/custom/tab-button";
import { FormDetailsRightTabItem } from "@/data/interfaces/shared.interface";
import { RightTabsProps } from "../types/form-details.types";
import {
  MAIN_FORM_DETAILS_RIGHT_TABS,
  SUB_FORM_DETAILS_RIGHT_TABS,
} from "@/data/constants/form-details.constants";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ChevronDown } from "lucide-react";

const RightTabs: React.FC<RightTabsProps> = ({
  activeRightTab,
  setActiveRightTab,
  formType,
}) => {
  const tabs =
    formType === "MAIN_FORM"
      ? MAIN_FORM_DETAILS_RIGHT_TABS
      : SUB_FORM_DETAILS_RIGHT_TABS;

  const visibleTabs = tabs.slice(0, 3);
  const dropdownTabs = tabs.slice(4);

  return (
    <div className="flex gap-2 items-center">
      {visibleTabs.map((tab: FormDetailsRightTabItem) => (
        <TabButton
          key={tab.key}
          label={tab.label}
          icon={tab.icon}
          isActive={activeRightTab === tab.key}
          onClick={() => setActiveRightTab(tab.key)}
        />
      ))}

      {dropdownTabs.length > 0 && (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="h-8 text-muted">
              <ChevronDown size={18} />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {dropdownTabs.map((tab: FormDetailsRightTabItem) => (
              <DropdownMenuItem
                key={tab.key}
                onClick={() => setActiveRightTab(tab.key)}
                className={activeRightTab === tab.key ? "bg-accent" : ""}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </div>
  );
};

export default RightTabs;
