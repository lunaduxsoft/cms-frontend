import React, { useMemo, useEffect, useState } from "react";
import { ArrowRight, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import TabButton from "@/components/ui/custom/tab-button";
import DynamicApprovalFlow from "@/features/case-management/view-case/components/DynamicApprovalFlow";
import QuickviewCard from "./QuickViewCard";
import { Paragraph } from "@/components/ui/custom/typography";
import UpdateCase from "../../update-case/components/UpdateCase";
import { BsCardText } from "react-icons/bs";
import AssignUserModal from "./execute-workflow-step/AssignUserModal";

interface SideInfoPanelProps {
  show: boolean;
  caseData: any;
  caseLoading: boolean;
  activeGroupLevel: any;
  formFields: any;
  caseId: string;
  fmr1MappingId: string;
  onSaveFormFields: (payload: any) => Promise<void>;
  onViewAllApprovals: () => void;
  onDataUpdate: () => void;
  activeSideTab: string;
  onTabChange: (tab: string) => void;
  onToggleFullScreen: () => void;
  refetchWorkflow: () => void;
}

const SideInfoPanel: React.FC<SideInfoPanelProps> = ({
  show,
  caseData,
  caseLoading,
  activeGroupLevel,
  formFields,
  caseId,
  onViewAllApprovals,
  onDataUpdate,
  activeSideTab,
  onTabChange,
  refetchWorkflow,
}) => {
  const [assignUserModalLevel, setAssignUserModalLevel] = useState(null);

  const updateTabLabel = useMemo(() => {
    return `Update ${
      caseData?.case_form_type_mapping?.[0]?.form_type?.name || "Form"
    }`;
  }, [caseData]);

  const activeUserLevel = useMemo(() => {
    const users =
      activeGroupLevel?.[0]?.active_case_group_level?.case_user_level;

    if (!Array.isArray(users)) {
      return null;
    }

    return (
      users.find(
        (user) =>
          Array.isArray(user.case_step_status) &&
          user.case_step_status.some(
            (step: any) => step.step_status === "ACTIVE"
          )
      ) || null
    );
  }, [activeGroupLevel]);

  const hasEditPermission = useMemo(() => {
    if (!formFields || !Array.isArray(formFields)) {
      return false;
    }
    return formFields.some((field) =>
      field.permissions?.some((p: any) => p.permission === "EDIT")
    );
  }, [formFields]);

  useEffect(() => {
    if (!hasEditPermission && activeSideTab === updateTabLabel) {
      onTabChange("Case Details");
    }
  }, [hasEditPermission, activeSideTab, updateTabLabel, onTabChange]);

  const sideTabsList = useMemo(() => {
    const tabs = [];
    tabs.push({ icon: <BsCardText />, label: "Case Details" });
    tabs.push({ icon: <Pencil />, label: "Update Case" });
    return tabs;
  }, [hasEditPermission, updateTabLabel]);

  if (!show) {
    return null;
  }

  return (
    <div
      className={`relative flex flex-col h-full min-h-0 transition-all duration-300 ${
        show ? "w-[35%] border-l flex-shrink-0" : "w-0 border-none"
      }`}
    >
      <div className="flex justify-between gap-2 border-b px-2 sticky top-0 bg-white z-10 shrink-0">
        {sideTabsList.map((tab, index) => (
          <TabButton
            key={index}
            label={tab.label}
            icon={tab.icon}
            isActive={activeSideTab === tab.label}
            onClick={() => onTabChange(tab.label)}
            className={sideTabsList.length === 1 ? "w-full" : "w-1/2"}
          />
        ))}
      </div>
      <div className="flex-1 min-h-0 overflow-y-auto">
        {activeSideTab === "Case Details" && (
          <div className="pb-2">
            <QuickviewCard
              caseData={caseData}
              loading={caseLoading}
              activeUser={activeUserLevel}
            />
            <div className="border-t py-2 px-4">
              <div className="flex justify-between items-center pb-2">
                <Paragraph>{activeGroupLevel?.[0]?.group_name} Flow</Paragraph>
                <Button
                  variant="link"
                  className="font-light text-primary cursor-pointer text-sm flex hover:no-underline items-center"
                  onClick={onViewAllApprovals}
                >
                  View All <ArrowRight size={14} />
                </Button>
              </div>
              {activeGroupLevel?.map((group: any) => {
                const groupName = group?.case_group_level?.group?.name;

                return (
                  <div key={group.id} className="mb-6">
                    <div className="flex justify-between items-center">
                      <Paragraph>{groupName}</Paragraph>
                    </div>

                    <DynamicApprovalFlow
                      approvalData={[group.case_group_level]}
                      onAssignUserClick={(level) =>
                        setAssignUserModalLevel(level)
                      }
                      canAssignUser={true}
                    />
                  </div>
                );
              })}{" "}
            </div>
          </div>
        )}
        {activeSideTab === "Update Case" && (
          <UpdateCase
            caseId={caseId}
            incidentCategorizationId={caseData?.incident_categorization_id}
            isActive={caseData?.is_active}
            caseStatusId={caseData?.case_status_id}
            caseSubStatusId={caseData?.case_sub_status_id}
            onSubmitSuccess={onDataUpdate}
            activeUserId={activeUserLevel?.id}
          />
        )}
      </div>
      <AssignUserModal
        isOpen={!!assignUserModalLevel}
        onClose={() => setAssignUserModalLevel(null)}
        caseUserLevel={assignUserModalLevel}
        caseId={caseId}
        activeGroupLevel={activeGroupLevel}
        refetchWorkflow={refetchWorkflow}
      />
    </div>
  );
};

export default SideInfoPanel;
