import { HelpCircle, X } from "lucide-react";
import React from "react";
import { NavLink, useNavigate, useLocation } from "react-router-dom";
import { SmallText } from "@/components/ui/custom/typography";
import { cn } from "@/lib/utils";
import usePageInfoNew from "../hooks/usePageInfoNew";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@/store/store";
import { closeTab, switchTab } from "@/store/case-management/caseTabsSlice";

interface ViewCaseMainNavProps {
  onClick?: () => void;
}

const ViewCaseMainNav: React.FC<ViewCaseMainNavProps> = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();

  const { title, Icon } = usePageInfoNew();

  const { tabs, activeTabId } = useSelector((s: RootState) => s.caseTabs);

  const origin =
    new URLSearchParams(location.search).get("origin") || "AllActive";

  const handleCloseCase = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    dispatch(closeTab(id));

    const remaining = tabs.filter((t) => t.id !== id);
    if (remaining.length > 0) {
      navigate(
        `/case-management/view-new/${remaining[remaining.length - 1].id}`
      );
    } else {
      navigate(`/cases?type=${origin}`);
    }
  };

  const handleSwitchTab = (id: string) => {
    dispatch(switchTab(id));
    const tab = tabs.find((t) => t.id === id);
    if (!tab) return;
    const params = new URLSearchParams(location.search);
    params.set("origin", tab.origin);
    const sideTab = params.get("sideTab") || "Workflow";
    const mainTab = params.get("mainTab") || "FMR1";
    params.set("sideTab", sideTab);
    params.set("mainTab", mainTab);
    navigate(`/case-management/view-new/${id}?${params.toString()}`);
  };

  return (
    <div className="px-6 pl-3 flex justify-between items-center  h-[56px]">
      <div className="flex gap-4 font-medium">
        <button
          className="flex items-center capitalize hover:text-primary"
          onClick={() => navigate(`/cases?type=${origin}`)}
        >
          {Icon && React.createElement(Icon, { size: 18 })}
          <span className="ml-2">{title}</span>
        </button>

        <div className="flex items-end h-full overflow-x-auto no-scrollbar gap-2">
          {tabs.map((tab, index) => {
            const isActive = tab.id === activeTabId;
            const isLast = index === tabs.length - 1;

            return (
              <div
                key={tab.id}
                onClick={() => handleSwitchTab(tab.id)}
                className={cn(
                  "group relative flex justify-between items-center gap-3 px-4 py-2 pr-2 h-[45px] text-sm select-none cursor-pointer transition-all",
                  "bg-white text-gray-900 border-gray-300",
                  isActive && "border border-b-0 rounded-t-lg",
                  !isActive &&
                    !isLast &&
                    "relative after:absolute after:right-0 after:top-2 after:bottom-2 after:w-[1px] after:bg-gray-300"
                )}
              >
                {isActive && (
                  <div className="w-2 h-2 rounded-full shrink-0 bg-primary" />
                )}
                <span
                  className={`max-w-[150px] truncate font-normal ${
                    isActive && ""
                  }`}
                >
                  {tab.caseId}
                </span>
                <button
                  onClick={(e) => handleCloseCase(tab.id, e)}
                  className="ml-1 p-1 rounded-full"
                >
                  <X size={12} />
                </button>
              </div>
            );
          })}
        </div>
      </div>

      <NavLink to="/help-support">
        <SmallText
          className="flex gap-2 items-center text-muted hover:text-gray-900"
          variant="muted"
        >
          <HelpCircle size={16} /> Help
        </SmallText>
      </NavLink>
    </div>
  );
};

export default ViewCaseMainNav;
