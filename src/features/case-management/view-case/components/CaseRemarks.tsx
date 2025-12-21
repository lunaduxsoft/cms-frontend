import React from "react";
import { Remark } from "@/data/interfaces/case/case-view.interface";
import { formatDateTimeToLocal } from "@/utils/shared.utils";
import { MessageSquareWarning } from "lucide-react";
import { ExtraSmallText, SmallText } from "@/components/ui/custom/typography";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import CaseRemarkItemSkeleton from "@/components/ui/skeleton/CaseRemarkItemSkeleton";
import EmptyState from "@/components/ui/custom/empty-state";
import { CASE_MANAGEMENT_CONFIG } from "../../constants/case-management.constants";
import { cn } from "@/lib/utils";

interface CaseRemarksProps {
  loading: boolean;
  remarks: Remark[];
  recentRemarksCount?: number;
  remarkClassName?: string;
}

const CaseRemarks: React.FC<CaseRemarksProps> = ({
  loading,
  remarks,
  recentRemarksCount,
  remarkClassName,
}) => {
  if (loading) {
    return <CaseRemarkItemSkeleton />;
  }

  if (remarks.length === 0) {
    return (
      <EmptyState
        title={CASE_MANAGEMENT_CONFIG.CASE_REMARKS.CASE_REMARKS_EMPTY_TITLE}
        icon={MessageSquareWarning}
        description={
          CASE_MANAGEMENT_CONFIG.CASE_REMARKS.CASE_REMARKS_EMPTY_DESCRIPTION
        }
      />
    );
  }

  const remarksToDisplay = recentRemarksCount
    ? remarks.slice(0, recentRemarksCount)
    : remarks;

  return (
    <div className="space-y-4">
      {remarksToDisplay.map((remark) => {
        const fullName =
          [
            remark.created.first_name,
            remark.created.middle_name,
            remark.created.last_name,
          ]
            .filter(Boolean)
            .join(" ") || "Unknown User";

        const initials = fullName
          .split(" ")
          .map((n) => n[0])
          .join("")
          .slice(0, 2)
          .toUpperCase();

        return (
          <div
            key={remark.id}
            className={cn(
              "flex flex-col gap-2 p-3 bg-white rounded-md border",
              remarkClassName
            )}
          >
            <div className="flex items-start gap-3">
              <Avatar className="relative z-10" title={fullName}>
                <AvatarFallback>{initials}</AvatarFallback>
              </Avatar>

              <div className="w-full">
                <div className="flex items-center justify-between w-full">
                  <SmallText className="capitalize">{fullName}</SmallText>
                  <ExtraSmallText
                    variant="muted"
                    className="flex items-center gap-1"
                  >
                    {formatDateTimeToLocal(remark.created_at)}
                  </ExtraSmallText>
                </div>
                <SmallText variant="muted" className="text-justify">
                  {remark.remark}
                </SmallText>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default CaseRemarks;
