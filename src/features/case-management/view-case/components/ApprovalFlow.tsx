import { Check, Clock } from "lucide-react";
import React from "react";

export enum CaseStepStatus {
  ACTIVE = "ACTIVE",
  COMPLETED = "COMPLETED",
  PENDING_APPROVAL = "PENDING_APPROVAL",
  SENT_BACK = "SENT_BACK",
  NULL = "NULL",
}

interface Level {
  name: string;
  status: CaseStepStatus;
}

interface ApprovalFlowProps {
  levels: Level[];
  currentScenario: number;
}

const ApprovalFlow: React.FC<ApprovalFlowProps> = ({
  levels,
  currentScenario,
}) => {
  const getLevelStyles = (level: Level, levelIndex: number) => {
    let icon: React.ReactNode | null = null;
    let bgColor: string = "bg-gray-200";
    const iconColor: string = "black";

    switch (currentScenario) {
      case 1:
        if (level.status === CaseStepStatus.ACTIVE && levelIndex === 0) {
          icon = <Check size={20} color={iconColor} />;
        } else {
          icon = <Clock size={20} color={iconColor} />;
        }
        bgColor = "bg-gray-200";
        break;

      case 2:
        if (
          level.status === CaseStepStatus.PENDING_APPROVAL &&
          levelIndex === 0
        ) {
          icon = <Check size={20} color="white" />;
          bgColor = "bg-yellow-500";
        } else if (level.status === CaseStepStatus.ACTIVE && levelIndex === 1) {
          icon = <Check size={20} color={iconColor} />;
          bgColor = "bg-gray-200";
        } else {
          icon = <Clock size={20} color={iconColor} />;
          bgColor = "bg-gray-200";
        }
        break;

      case 3:
        if (level.status === CaseStepStatus.ACTIVE && levelIndex === 0) {
          icon = <Check size={20} color="white" />;
          bgColor = "bg-yellow-500";
        } else {
          icon = <Clock size={20} color={iconColor} />;
          bgColor = "bg-gray-200";
        }
        break;

      case 4:
        if (level.status === CaseStepStatus.COMPLETED && levelIndex === 0) {
          icon = <Check size={20} color="white" />;
          bgColor = "bg-green-600";
        } else if (level.status === CaseStepStatus.ACTIVE && levelIndex === 1) {
          icon = <Check size={20} color="white" />;
          bgColor = "bg-yellow-500";
        } else {
          icon = <Clock size={20} color={iconColor} />;
          bgColor = "bg-gray-200";
        }
        break;

      case 5:
        if (level.status === CaseStepStatus.COMPLETED && levelIndex === 0) {
          icon = <Check size={20} color="white" />;
          bgColor = "bg-green-600";
        } else if (
          level.status === CaseStepStatus.PENDING_APPROVAL &&
          levelIndex === 1
        ) {
          icon = <Clock size={20} color="white" />;
          bgColor = "bg-yellow-500";
        } else if (level.status === CaseStepStatus.ACTIVE && levelIndex === 2) {
          icon = <Check size={20} color={iconColor} />;
          bgColor = "bg-gray-200";
        }
        break;

      case 6:
        if (level.status === CaseStepStatus.COMPLETED && levelIndex === 0) {
          icon = <Check size={20} color="white" />;
          bgColor = "bg-green-600";
        } else if (
          level.status === CaseStepStatus.PENDING_APPROVAL &&
          levelIndex === 1
        ) {
          icon = <Clock size={20} color="white" />;
          bgColor = "bg-yellow-500";
        } else if (level.status === CaseStepStatus.ACTIVE && levelIndex === 2) {
          icon = <Clock size={20} color={iconColor} />;
          bgColor = "bg-gray-200";
        } else {
          icon = <Clock size={20} color={iconColor} />;
          bgColor = "bg-gray-200";
        }
        break;

      default:
        icon = <Clock size={20} color={iconColor} />;
        bgColor = "bg-gray-200";
        break;
    }

    return { icon, bgColor, iconColor };
  };

  return (
    <div className="mt-2">
      <div className="relative py-4">
        <div
          className={`absolute left-4 top-14 bottom-6 w-0.5 bg-gray-300`}
          style={{ zIndex: 0 }}
        ></div>

        <div className="flex flex-col space-y-6">
          {levels.map((level, index) => {
            const { icon, bgColor } = getLevelStyles(level, index);

            return (
              <div key={index} className="flex gap-2 items-start relative">
                <div
                  className={`w-8 h-8 rounded-full ${bgColor} p-2 flex justify-center items-center z-10`}
                >
                  {icon}
                </div>
                <div>
                  <p className="m-0">{level.name}</p>
                  {level.status !== CaseStepStatus.NULL && (
                    <span className="text-xs text-gray-500">
                      Received 15 Aug, 2024 - Forwarded 18 Aug, 2025
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default ApprovalFlow;
