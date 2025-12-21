import React, { useMemo } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDate, formatDateTimeToLocal } from "@/utils/shared.utils";
import { ExtraSmallText, SmallText } from "@/components/ui/custom/typography";
import {
  useGetTatInfoQuery,
  useGetUserTatQuery,
} from "@/store/case-management/updateCaseApiSlice";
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
import { useGetCaseAssigmentQuery } from "@/store/case-management/caseManagementApiSlice";

interface QuickviewCardProps {
  caseData: any | null;
  loading: boolean;
  activeUser: any | null;
}

interface HierarchyItem {
  level_hierarchy: { name: string };
  entity: { name: string };
}

interface DetailItemProps {
  label: string;
  children: React.ReactNode;
}

const DetailItem: React.FC<DetailItemProps> = ({ label, children }) => (
  <div>
    <ExtraSmallText variant="muted">{label}</ExtraSmallText>
    <SmallText className="block truncate">{children || "-"}</SmallText>
  </div>
);

const renderWithTooltip = (items: string[]) => {
  if (!items.length) return "-";
  if (items.length === 1) return items[0];

  const [first, ...rest] = items;

  if (rest.length > 2) {
    return (
      <div className="flex items-center gap-1">
        <span>{first}</span>
        <DropdownMenu>
          <DropdownMenuTrigger className="text-sm text-primary ml-1 cursor-pointer">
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
          <TooltipTrigger className="text-sm text-primary ml-1 cursor-pointer">
            +{rest.length}
          </TooltipTrigger>
          <TooltipContent>
            <div className="flex flex-col gap-1">
              {rest.map((item, idx) => (
                <div key={idx} className="text-sm">
                  {item}
                </div>
              ))}
            </div>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    </div>
  );
};
const QuickviewCard: React.FC<QuickviewCardProps> = ({
  caseData,
  loading: isCaseLoading,
  activeUser,
}) => {
  const { data: subStatusTat, isLoading: isSubStatusTatLoading } =
    useGetTatInfoQuery(
      { caseId: caseData?.id, subStatusId: caseData?.case_sub_status_id },
      { skip: !caseData?.id || !caseData?.case_sub_status_id }
    );

  const { data: userTat, isLoading: isUserTatLoading } = useGetUserTatQuery(
    activeUser?.id,
    { skip: !activeUser?.id }
  );

  const { data: caseAssignmentData, isLoading: _isAssignmentLoading } =
    useGetCaseAssigmentQuery({ caseId: caseData?.id }, { skip: !caseData?.id });

  const loading = isCaseLoading || isSubStatusTatLoading || isUserTatLoading;

  const memoizedDetails = useMemo(() => {
    if (!caseData) return null;

    const { case_id, created, created_at, updated_at, product_type } = caseData;

    const {
      first_name: cFirst,
      middle_name: cMiddle,
      last_name: cLast,
    } = created || {};

    const caseAssignments = Array.isArray(caseAssignmentData?.data)
      ? caseAssignmentData.data
      : [];

    const assignedDepartments =
      caseAssignments
        ?.map((data: { assigned_group: any }) => data?.assigned_group?.name)
        .filter(Boolean) || [];

    const assignedUsers =
      caseAssignments
        ?.map((data: { assigned_user: any }) => {
          const user = data?.assigned_user;
          if (!user) return null;
          const fullName = [user.first_name, user.middle_name, user.last_name]
            .filter((n) => n && n.trim() !== "")
            .join(" ");
          return fullName || null;
        })
        .filter(Boolean) || [];

    return [
      { label: "Case ID", value: case_id },
      {
        label: "Created By",
        value: `${cFirst ?? ""} ${cMiddle ?? ""} ${cLast ?? ""}`
          .replace(/\s+/g, " ")
          .trim(),
      },
      { label: "Created On", value: formatDateTimeToLocal(created_at) },
      { label: "Updated On", value: formatDateTimeToLocal(updated_at) },
      {
        label: "Assigned Department",
        value: renderWithTooltip(assignedDepartments),
      },
      {
        label: "Assigned User",
        value: renderWithTooltip(assignedUsers),
      },
      { label: "Product", value: product_type?.name },
    ];
  }, [caseData, caseAssignmentData]);

  return (
    <div className="bg-[#F6F8FC] px-4">
      {loading ? (
        <div className="grid grid-cols-2 gap-4 py-4">
          {Array.from({ length: 8 }).map((_, index) => (
            <div key={index} className="space-y-1">
              <Skeleton className="h-3 w-16" />
              <Skeleton className="h-4 w-24" />
            </div>
          ))}
        </div>
      ) : caseData && memoizedDetails ? (
        <>
          <div className="grid grid-cols-2 gap-3 py-3 pb-2">
            {memoizedDetails.map((item) => (
              <DetailItem key={item.label} label={item.label}>
                {item.value}
              </DetailItem>
            ))}
          </div>
          {caseData.entity_hierarchy_mapping?.length > 0 && (
            <div className="space-y-1 border-t py-3 pb-2">
              <div className="grid grid-cols-2 gap-3">
                {caseData.entity_hierarchy_mapping.map(
                  (item: HierarchyItem, index: number) => (
                    <DetailItem key={index} label={item.level_hierarchy.name}>
                      {item.entity.name}
                    </DetailItem>
                  )
                )}
              </div>
            </div>
          )}
          <div className="space-y-1 border-t py-3 pb-3">
            <div className="grid grid-cols-2 gap-3">
              <DetailItem label="Status Due Date">
                {subStatusTat?.tat_due_date
                  ? formatDate(subStatusTat.tat_due_date)
                  : "-"}
              </DetailItem>

              <DetailItem label="User Level Due Date">
                {userTat?.tat_due_date ? formatDate(userTat.tat_due_date) : "-"}
              </DetailItem>
            </div>
          </div>
        </>
      ) : (
        <div className="p-4">
          <SmallText>No data available.</SmallText>
        </div>
      )}
    </div>
  );
};

export default QuickviewCard;
