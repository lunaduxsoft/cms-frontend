import React, { useEffect, useState } from "react";
import SheetModal from "@/components/ui/custom/sheet-modal";
import { getRequest } from "@/utils/api-functions";
import { handleError } from "@/utils/shared.utils";
import DynamicApprovalFlow from "./DynamicApprovalFlow";
import CaseApprovalFlowSkeleton from "@/components/ui/skeleton/ApprovalStepSkeleton";

interface CaseStepStatus {
  id: string;
  step_status: string;
  started_at: string | null;
  completed_at: string | null;
}

interface TransformedGroupLevel {
  id: string;
  sequence_order: number;
  group: { name: string };
  case_user_level: {
    id: string;
    sequence_order: number;
    assigned_role: string | null;
    assigned_user: {
      first_name: string;
      middle_name: string | null;
      last_name: string;
    } | null;
    latest_case_step_status: CaseStepStatus | null;
  }[];
}

interface CaseUserLevel {
  id: string;
  sequence_order: number;
  assigned_actor: string;
  assigned_role: string | null;
  assigned_user: any;
  assigned_user_id: string | null;
  case_step_status: CaseStepStatus[];
}

interface CaseGroupLevel {
  id: string;
  sequence_order: number;
  group: { name: string };
  case_user_level: CaseUserLevel[];
}

interface ApprovalFlowData {
  id: string;
  case_workflow: { case_group_level: CaseGroupLevel[] };
}

const CaseApprovalFlow: React.FC<{
  caseId: string;
  isOpen: boolean;
  onClose: () => void;
}> = ({ caseId, isOpen, onClose }) => {
  const [approvalFlowData, setApprovalFlowData] =
    useState<ApprovalFlowData | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const fetchApprovalFlowData = async () => {
    setIsLoading(true);
    try {
      const response = await getRequest(`/view-workflow/${caseId}`);
      if (response.success) {
        setApprovalFlowData(response.data.data);
      }
    } catch (error) {
      handleError(error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (caseId && isOpen) {
      fetchApprovalFlowData();
    }
  }, [caseId, isOpen]);

  const transformToGroupLevelForChild = (
    caseGroupLevel: CaseGroupLevel
  ): TransformedGroupLevel => {
    return {
      id: caseGroupLevel.id,
      sequence_order: caseGroupLevel.sequence_order,
      group: {
        name: caseGroupLevel.group.name,
      },
      case_user_level: caseGroupLevel.case_user_level.map((userLevel) => {
        const latestStatus =
          userLevel.case_step_status?.find((s) => s.step_status === "ACTIVE") ||
          userLevel.case_step_status?.[0] ||
          null;

        return {
          id: userLevel.id,
          sequence_order: userLevel.sequence_order,
          assigned_role: userLevel.assigned_role,
          assigned_user: userLevel.assigned_user,
          latest_case_step_status: latestStatus,
        };
      }),
    };
  };

  return (
    <SheetModal
      title="Workflow Progress"
      onClose={onClose}
      isOpen={isOpen}
      hideFooter
    >
      <div className="p-6 overflow-y-auto max-h-[100vh] pb-20">
        {isLoading && <CaseApprovalFlowSkeleton />}
        {!isLoading &&
          !approvalFlowData?.case_workflow?.case_group_level.length && (
            <p className="text-sm text-muted-foreground">
              No approval flow data available.
            </p>
          )}
        {!isLoading &&
          approvalFlowData?.case_workflow?.case_group_level.map(
            (groupLevel) => (
              <div key={groupLevel.id} className="mb-6">
                <h3 className="capitalize">
                  {groupLevel.group.name.toLowerCase()}
                </h3>
                <DynamicApprovalFlow
                  approvalData={[transformToGroupLevelForChild(groupLevel)]}
                />
              </div>
            )
          )}
      </div>
    </SheetModal>
  );
};

export default CaseApprovalFlow;
