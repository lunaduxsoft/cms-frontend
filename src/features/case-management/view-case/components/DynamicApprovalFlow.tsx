import { CircleCheck, Clock, ClockFading, Pencil } from "lucide-react";
import React from "react";
import { formatDateTimeToLocal } from "@/utils/shared.utils";
import { SmallText } from "@/components/ui/custom/typography";

interface AssignedUser {
  first_name: string;
  middle_name: string | null;
  last_name: string;
}

interface CaseStepStatus {
  step_status: "ACTIVE" | "COMPLETED" | "PENDING_APPROVAL" | string;
  started_at: string | null;
  completed_at: string | null;
}

interface UserLevelFromAPI {
  id: string;
  sequence_order: number;
  assigned_role: string | null;
  assigned_user: AssignedUser | null;
  latest_case_step_status: CaseStepStatus | null;
}

interface GroupLevelFromAPI {
  id: string;
  sequence_order: number;
  group: { name: string };
  case_user_level: UserLevelFromAPI[];
}

interface DynamicApprovalFlowProps {
  approvalData: GroupLevelFromAPI[];
  onAssignUserClick?: (level: any) => void;
  canAssignUser?: boolean;
}

const DynamicApprovalFlow: React.FC<DynamicApprovalFlowProps> = ({
  approvalData,
  onAssignUserClick,
  canAssignUser,
}) => {
  const userLevels = approvalData[0]?.case_user_level || [];
  if (!approvalData || approvalData.length === 0 || userLevels.length === 0) {
    return (
      <div className="py-2 text-sm text-muted">No axpproval steps defined.</div>
    );
  }

  return (
    <div className="relative py-3">
      <div
        className="absolute left-4 top-3 bottom-8 w-0.5 bg-gray-300"
        aria-hidden="true"
      />

      <div className="flex flex-col space-y-6">
        {userLevels.map((level) => {
          const statusInfo = level?.latest_case_step_status || {
            step_status: "PENDING",
            started_at: null,
            completed_at: null,
          };
          const { step_status, started_at, completed_at } = statusInfo;

          let icon: React.ReactNode;
          let bgColor: string;

          switch (step_status) {
            case "COMPLETED":
              icon = <CircleCheck size={18} color="#fff" />;
              bgColor = "bg-green-500";
              break;
            case "ACTIVE":
              icon = <ClockFading size={18} color="#1E293B" />;
              bgColor = "bg-yellow-300";
              break;
            default:
              icon = <Clock size={18} color="#1E293B" />;
              bgColor = "bg-slate-200";
              break;
          }

          const userFullName = level.assigned_user
            ? `${level.assigned_user.first_name} ${level.assigned_user.last_name}`.trim()
            : level.assigned_role === "GROUP_ACTION"
            ? "Group Action"
            : level.assigned_role === "ON_DEMAND"
            ? "On Demand"
            : "Unassigned";

          return (
            <div key={level.id} className="flex gap-2 items-start relative">
              <div
                className={`w-8 h-8 rounded-full ${bgColor} p-1.5 flex justify-center items-center z-10 shrink-0`}
              >
                {icon}
              </div>

              <div>
                <div className="flex gap-2 items-center">
                  <SmallText className="m-0 capitalize">
                    {userFullName.toLowerCase() === "on demand"
                      ? "Yet to Assign"
                      : userFullName.toLowerCase()}
                  </SmallText>
                  {level.assigned_role === "ON_DEMAND" && canAssignUser && (
                    <button
                      onClick={() => onAssignUserClick?.(level)}
                      className="absolute right-0 top-0 p-1 hover:bg-gray-200 rounded"
                    >
                      <Pencil size={14} />
                    </button>
                  )}
                </div>

                <div className="text-xs text-gray-500">
                  {step_status === "PENDING" && <span>Pending</span>}
                  {started_at && (
                    <span>Received: {formatDateTimeToLocal(started_at)}</span>
                  )}
                  {completed_at && (
                    <span className="block">
                      Forwarded: {formatDateTimeToLocal(completed_at)}
                    </span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default DynamicApprovalFlow;
