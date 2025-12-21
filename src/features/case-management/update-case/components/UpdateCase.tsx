import React, { useMemo } from "react";
import { format } from "date-fns";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import SearchSelect from "@/components/ui/custom/search-select";
import DateInput from "@/components/ui/custom/date-input";
import SubmitButton from "@/components/ui/custom/submit-button";
import CancelButton from "@/components/ui/custom/cancel-button";
import { SmallText } from "@/components/ui/custom/typography";
import { useUpdateCase } from "../hooks/useUpdateCase";
import DialogModal from "@/components/ui/custom/dialog";
import { Calendar, Clock, FileText } from "lucide-react";
import TabButton from "@/components/ui/custom/tab-button";
import TatHistorySection from "./TatHistorySection";

export interface SubStatusItem {
  id: string;
  name: string;
  tat_days?: number;
}

interface UpdateCaseProps {
  caseId: string;
  incidentCategorizationId: string;
  caseStatusId: string;
  caseSubStatusId?: string;
  isActive: boolean;
  onSubmitSuccess: () => void;
  activeUserId: string;
}

/**
 * UpdateCase Component
 *
 * A form for updating fraud case details including fraud nature, status,
 * sub-status, and action date. Supports TAT tracking, extension requests,
 * and permissions-based field control. Integrates with `useUpdateCase`
 * hook for state, validation, and API handling.
 */

const UpdateCase: React.FC<UpdateCaseProps> = (props) => {
  const {
    isDirty,
    isSaving,
    isExtensionModalOpen,
    activeExtensionTab,
    selectedCaseStatus,
    selectedIncidentCategorization,
    selectedIsActive,
    selectedSubStatus,
    selectedDate,
    targetDate,
    tatInfo,
    incidentCategorizations,
    caseStatuses,
    subStatusOptions,
    extensionUsers,
    extensionDays,
    extensionReason,
    selectedExtensionUser,
    isSubStatusLoading,
    isSubmittingExtension,
    canUpdateCaseStageStatus,
    canUpdateIncidentCategorization,
    canUpdateIncidentStatus,
    allowPastActionDate,
    setIsDirty,
    handleSaveChanges,
    handleCancel,
    setSelectedIncidentCategorization,
    handleCaseStatusChange,
    handleSubStatusChange,
    handleDateChange,
    setSelectedIsActive,
    setActiveExtensionTab,
    openExtensionModal,
    closeExtensionModal,
    handleExtensionRequest,
    setExtensionDays,
    setExtensionReason,
    setSelectedExtensionUser,
  } = useUpdateCase(props);

  const incidentStatusOptions = [
    { id: "true", name: "Pending" },
    { id: "false", name: "Closed" },
  ];

  const getSubStatusPlaceholder = () => {
    if (isSubStatusLoading) return "Loading...";
    if (!isSubStatusLoading && subStatusOptions.length === 0)
      return "No Status available";
    return "Select Case Status";
  };

  const extensionUserOptions = useMemo(
    () =>
      extensionUsers.map((user) => ({
        id: user.id,
        name: user.name,
        label: (
          <div className="flex flex-col">
            <SmallText>{user.fullName}</SmallText>
            <SmallText variant="muted">{user.email}</SmallText>
          </div>
        ),
      })),
    [extensionUsers]
  );
  const extensionTabs: {
    key: "request" | "history";
    label: string;
    icon: React.ReactNode;
  }[] = [
    { key: "request", label: "New Request", icon: <FileText size={16} /> },
    { key: "history", label: "Request History", icon: <Clock size={16} /> },
  ];

  return (
    <div>
      <div className={`space-y-4 p-4 ${isDirty ? "pb-18" : ""}`}>
        <div>
          <Label htmlFor="fraud-nature-select" className="mb-1 block">
            Incident Categorization
          </Label>
          <SearchSelect
            disabled={!canUpdateIncidentCategorization}
            value={selectedIncidentCategorization || ""}
            onValueChange={(value) => {
              setSelectedIncidentCategorization(value as string);
              setIsDirty(true);
            }}
            options={incidentCategorizations}
            placeholder="Select Incident Categorization"
            search
          />
        </div>
        <div>
          <Label className="mb-1 block">Incident Status</Label>
          <SearchSelect
            value={selectedIsActive || ""}
            onValueChange={(value) => {
              setSelectedIsActive(value as string);
              setIsDirty(true);
            }}
            options={incidentStatusOptions}
            placeholder="Select Incident Status"
            disabled={!canUpdateIncidentStatus}
          />
        </div>
        <div>
          <Label className="mb-1 block">Case Stage</Label>
          <SearchSelect
            disabled={!canUpdateCaseStageStatus}
            value={selectedCaseStatus || ""}
            onValueChange={handleCaseStatusChange}
            options={caseStatuses}
            placeholder="Select Case Stage"
            search
          />
        </div>
        <>
          <div>
            <Label className="mb-1 block">Case Status</Label>
            <SearchSelect
              disabled={
                isSubStatusLoading ||
                !canUpdateCaseStageStatus ||
                (!isSubStatusLoading && subStatusOptions.length === 0)
              }
              value={selectedSubStatus || ""}
              onValueChange={handleSubStatusChange}
              options={subStatusOptions}
              placeholder={getSubStatusPlaceholder()}
              search
            />
          </div>
          <div className="mt-4">
            <Label className="mb-1 block">TAT Days Configured</Label>
            <SmallText className="p-2 pl-3 rounded-md border text-muted">
              {tatInfo?.tat_days !== undefined && tatInfo?.tat_days !== null ? (
                <span className="text-primary">{tatInfo.tat_days}</span>
              ) : (
                "N/A"
              )}
            </SmallText>
          </div>
          <div>
            <Label className="mb-1 block">Action Date</Label>
            <DateInput
              value={selectedDate}
              onChange={handleDateChange}
              disabled={!canUpdateCaseStageStatus}
              disableFuture={false}
              allowPast={allowPastActionDate}
            />
          </div>
          <div className="mt-4">
            <Label className="mb-1 block">Target Date</Label>

            <SmallText
              className={`p-2 pl-4 rounded-md border flex items-center gap-2 ${
                targetDate ? "text-primary" : "text-muted"
              }`}
            >
              <Calendar size={16} color="black" />
              {targetDate ? format(targetDate, "PPP") : "N/A"}
            </SmallText>
          </div>

          {tatInfo.id && (
            <div className="mt-4">
              <Button
                onClick={openExtensionModal}
                disabled={!canUpdateCaseStageStatus}
                className="w-full"
              >
                Request Extension
              </Button>
            </div>
          )}
        </>
      </div>

      <DialogModal
        isOpen={isExtensionModalOpen}
        onClose={closeExtensionModal}
        title="Request Extension"
        {...(activeExtensionTab === "request" && {
          onSave: handleExtensionRequest,
          isSaveDisabled:
            isSubmittingExtension ||
            !selectedExtensionUser ||
            !extensionDays ||
            !extensionReason.trim(),
        })}
        hideFooter={activeExtensionTab === "history"}
        className="max-w-[73%] h-[79vh]"
        childClassName="overflow-y-hidden"
      >
        {" "}
        <div className="flex flex-col w-full h-full">
          <div className="flex border-b px-4">
            {extensionTabs.map((tab) => (
              <TabButton
                key={tab.key}
                label={tab.label}
                icon={tab.icon}
                isActive={activeExtensionTab === tab.key}
                onClick={() => setActiveExtensionTab(tab.key)}
              />
            ))}
          </div>

          {activeExtensionTab === "request" ? (
            <div className="space-y-4 p-4 px-6">
              <div>
                <Label className="mb-1">
                  Select Approver <span className="text-red-500">*</span>
                </Label>
                <SearchSelect
                  value={selectedExtensionUser}
                  onValueChange={(value) =>
                    setSelectedExtensionUser(value as string)
                  }
                  options={extensionUserOptions}
                  placeholder="Select Approver"
                  search
                />
              </div>
              <div>
                <Label className="mb-1">
                  Extend Number of Days <span className="text-red-500">*</span>
                </Label>
                <Input
                  type="number"
                  value={extensionDays}
                  onChange={(e) =>
                    setExtensionDays(
                      e.target.value ? Number(e.target.value) : ""
                    )
                  }
                  placeholder="Enter number of days..."
                  min="1"
                />
              </div>
              <div>
                <Label className="mb-1">
                  Reason <span className="text-red-500">*</span>
                </Label>
                <Textarea
                  value={extensionReason}
                  onChange={(e) => setExtensionReason(e.target.value)}
                  placeholder="Enter Reason here..."
                  rows={4}
                  className="resize-none"
                />
              </div>
            </div>
          ) : (
            <div className="flex-1 min-h-0">
              <TatHistorySection caseId={props.caseId} />
            </div>
          )}
        </div>
      </DialogModal>

      {isDirty && (
        <div className="absolute bottom-0 z-30 w-full border-t bg-[#F6F8FC] shadow-md">
          <div className="flex justify-end gap-2 p-4 py-2">
            <CancelButton variant="outline" onClick={handleCancel}>
              Cancel
            </CancelButton>
            <SubmitButton onClick={handleSaveChanges} disabled={isSaving}>
              {isSaving ? "Saving..." : "Save"}
            </SubmitButton>
          </div>
        </div>
      )}
    </div>
  );
};

export default UpdateCase;
