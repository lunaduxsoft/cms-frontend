import React, { useState, useMemo, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { X, ChevronDown, ChevronUp } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDate, formatDateTimeToLocal } from "@/utils/shared.utils";
import { ExtraSmallText, SmallText } from "@/components/ui/custom/typography";
import { useGetUserTatQuery } from "@/store/case-management/updateCaseApiSlice";
import { useGetCaseAssigmentQuery } from "@/store/case-management/caseManagementApiSlice";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import { FiMinimize2 } from "react-icons/fi";

interface CaseHeaderProps {
  isFullScreen?: boolean;
  onCancel?: () => void;
  caseData: any | null;
  loading: boolean;
  activeUser?: any | null;
}

interface HierarchyItem {
  level_hierarchy: { name: string };
  entity: { name: string };
}

interface DetailItemProps {
  label: string;
  children: React.ReactNode;
}

const DetailItem: React.FC<DetailItemProps> = ({ label, children }) => {
  return (
    <div>
      <ExtraSmallText variant="muted">{label}</ExtraSmallText>
      <SmallText className={`block truncate`}>{children || "-"}</SmallText>
    </div>
  );
};

const renderWithTooltip = (items: string[]) => {
  if (!items?.length) return "-";
  if (items.length === 1) return items[0];
  const [first, ...rest] = items;

  if (rest.length > 2) {
    return (
      <div className="flex items-center gap-1">
        <span>{first}</span>
        <DropdownMenu>
          <DropdownMenuTrigger className="text-sm text-primary cursor-pointer">
            +{rest.length}
          </DropdownMenuTrigger>
          <DropdownMenuContent className="max-h-48 overflow-y-auto">
            {rest.map((item, idx) => (
              <DropdownMenuItem key={idx} className="text-sm">
                {item}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-1">
      <span>{first}</span>
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger className="text-sm text-primary cursor-pointer">
            +{rest.length}
          </TooltipTrigger>
          <TooltipContent>
            <div className="flex flex-col gap-1">
              {rest.map((item, idx) => (
                <div key={idx}>{item}</div>
              ))}
            </div>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    </div>
  );
};

const GRID_WRAPPER = "grid grid-cols-[60px_repeat(6,1fr)] items-center w-full";
const GRID_CONTENT = "col-start-2 col-span-6 grid grid-cols-6 gap-4";

const CaseHeaderWithQuickView: React.FC<CaseHeaderProps> = ({
  isFullScreen = false,
  onCancel,
  caseData,
  loading,
  activeUser,
}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const curtainRef = useRef<HTMLDivElement | null>(null);
  const [isExpanded, setIsExpanded] = useState(false);
  const [_isExiting, setIsExiting] = useState(false);

  const handleCloseClick = () => {
    if (isFullScreen && onCancel) return onCancel();

    setIsExiting(true);

    setTimeout(() => {
      const params = new URLSearchParams(location.search);
      const origin = params.get("origin") || "AllActive";
      navigate(`/cases?type=${encodeURIComponent(origin)}`);
    }, 300);
  };

  const { data: userTat } = useGetUserTatQuery(activeUser?.id, {
    skip: !activeUser?.id,
  });
  const { data: caseAssignmentData } = useGetCaseAssigmentQuery(
    { caseId: caseData?.id },
    { skip: !caseData?.id }
  );

  useEffect(() => {
    const ref = curtainRef.current;
    if (!ref) return;
    ref.style.maxHeight = isExpanded ? ref.scrollHeight + "px" : "0px";
  }, [isExpanded, loading]);

  const memoizedDetails = useMemo(() => {
    if (!caseData) return { row1: [], row2: [] };

    const { case_id, created, created_at, updated_at, product_type } = caseData;

    const assignments = Array.isArray(caseAssignmentData?.data)
      ? caseAssignmentData.data
      : [];

    const assignedDepartments = assignments
      .map((d: any) => d?.assigned_group?.name)
      .filter(Boolean);

    const assignedUsers = assignments
      .map((d: any) => {
        const u = d?.assigned_user;
        if (!u) return null;
        return [u.first_name, u.middle_name, u.last_name]
          .filter(Boolean)
          .join(" ");
      })
      .filter(Boolean);

    return {
      row1: [
        { label: "Case ID", value: case_id },
        { label: "Product Type", value: product_type?.name },
        {
          label: "Created By",
          value:
            [created?.first_name, created?.middle_name, created?.last_name]
              .filter(Boolean)
              .join(" ") || "-",
        },
        { label: "Assigned User", value: renderWithTooltip(assignedUsers) },
        {
          label: "Assigned Department",
          value: renderWithTooltip(assignedDepartments),
        },
        { label: "Created On", value: formatDateTimeToLocal(created_at) },
      ],
      row2: [
        { label: "Incident Status", value: caseData?.incident_status || "-" },
        {
          label: "Incident Categorization",
          value: caseData?.incident_categorization || "-",
        },
        { label: "Case Stage", value: caseData?.case_stage?.name || "-" },
        { label: "Case Status", value: caseData?.case_status?.name || "-" },
        {
          label: "User Due Date",
          value: userTat?.tat_due_date ? formatDate(userTat.tat_due_date) : "-",
        },
        { label: "Updated On", value: formatDateTimeToLocal(updated_at) },
      ],
    };
  }, [caseData, caseAssignmentData, userTat]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (!isExpanded) return;

      const curtainEl = curtainRef.current;
      if (!curtainEl) return;

      const clickedInsideCurtain = curtainEl.contains(event.target as Node);
      const clickedInsideHeader = (event.target as HTMLElement).closest(
        ".case-header-trigger"
      );

      if (!clickedInsideCurtain && !clickedInsideHeader) {
        setIsExpanded(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isExpanded]);

  return (
    <div className="bg-white border-b relative z-[50]">
      <div
        className={`${GRID_WRAPPER} p-3 cursor-pointer case-header-trigger`}
        onClick={() => setIsExpanded((p) => !p)}
      >
        <TooltipProvider delayDuration={1000}>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                onClick={(e) => {
                  e.stopPropagation();
                  handleCloseClick();
                }}
              >
                {isFullScreen ? <FiMinimize2 /> : <X size={18} />}
              </Button>
            </TooltipTrigger>

            <TooltipContent>
              {isFullScreen ? "Exit Full Screen" : "Close this case"}
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>

        {!loading ? (
          <div className={GRID_CONTENT}>
            {memoizedDetails.row1.map((item) => (
              <DetailItem key={item.label} label={item.label}>
                {item.value}
              </DetailItem>
            ))}
          </div>
        ) : (
          <div className={GRID_CONTENT}>
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="space-y-1">
                <Skeleton className="h-3 w-16" />
                <Skeleton className="h-4 w-24" />
              </div>
            ))}
          </div>
        )}

        <TooltipProvider delayDuration={1000}>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsExpanded((p) => !p);
                }}
                className="absolute right-3 top-1/2 -translate-y-1/2"
              >
                {isExpanded ? <ChevronUp /> : <ChevronDown />}
              </Button>
            </TooltipTrigger>

            <TooltipContent>
              {isExpanded ? "Collapse case details" : "Expand case details"}
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>

      <div
        ref={curtainRef}
        className="overflow-hidden transition-all duration-300 bg-white absolute w-full left-0 shadow-md z-[70]"
        style={{ top: "65px" }}
      >
        <div className={`${GRID_WRAPPER} p-2 border-b`}>
          <div className={GRID_CONTENT}>
            {memoizedDetails.row2.map((item) => (
              <DetailItem key={item.label} label={item.label}>
                {item.value}
              </DetailItem>
            ))}
          </div>
        </div>

        {caseData?.entity_hierarchy_mapping?.length > 0 && (
          <div className={`${GRID_WRAPPER} p-2 border-b py-2.5`}>
            <div className={GRID_CONTENT}>
              {caseData.entity_hierarchy_mapping.map(
                (item: HierarchyItem, i: number) => (
                  <DetailItem key={i} label={item.level_hierarchy.name}>
                    {item.entity.name}
                  </DetailItem>
                )
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CaseHeaderWithQuickView;
