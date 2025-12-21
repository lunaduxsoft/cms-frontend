import React from "react";
import { Plus } from "lucide-react";
import CriteriaPatternEditor from "@/components/forms/rule-builder/CriteriaPatternEditor";
import FormModal from "@/components/forms/FormModal";
import { Button } from "@/components/ui/button";
import SearchSelect from "@/components/ui/custom/search-select";
import DeleteButton from "@/components/ui/custom/delete-button";
import { Paragraph, SmallText } from "@/components/ui/custom/typography";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import ApprovalWorkflowSkeleton from "@/components/ui/skeleton/ApprovalWorkflowSkeleton";
import { Textarea } from "@/components/ui/textarea-sanitize";
import { TriggerFilterType } from "@/data/enums/workflows.enums";
import {
  ApproverType,
  useApprovalWorkflowForm,
} from "../hooks/useApprovalWorkflowForm";
import NotePopover from "./NotePopover";
import RequestRuleBuilder from "@/components/forms/rule-builder/RequestRuleBuilder";

const reportingLevelOptions = [
  { id: "1", name: "Single Level", value: "1", label: "Single Level" },
  { id: "2", name: "Two Levels", value: "2", label: "Two Levels" },
  { id: "3", name: "Three Levels", value: "3", label: "Three Levels" },
  { id: "4", name: "Four Levels", value: "4", label: "Four Levels" },
  { id: "5", name: "Five Levels", value: "5", label: "Five Levels" },
];

const CreateApprovalWorkflow: React.FC = () => {
  const {
    workflowName,
    workflowDescription,
    filterType,
    rules,
    criteriaPattern,
    approvalLevels,
    isEditMode,
    approverTypeOptions,
    isUsersLoading,
    isFetchingWorkflow,
    isSubmitting,
    setWorkflowName,
    setWorkflowDescription,
    setFilterType,
    handleRulesChange,
    handlePatternChange,
    handleAddLevel,
    handleRemoveLevel,
    handleApproverTypeChange,
    handleUserChange,
    handleSubmit,
    handleCancel,
    getFilteredUserOptions,
    // ADD THESE HANDLERS TO YOUR HOOK
    handleReportingLevelChange,
    handleNoteSave,
  } = useApprovalWorkflowForm();

  return (
    <div>
      <FormModal
        title={
          isEditMode ? "Update Approval Workflow" : "Create Approval Workflow"
        }
        onSave={handleSubmit}
        onClose={handleCancel}
        isSubmitting={isSubmitting}
      >
        {isFetchingWorkflow && <ApprovalWorkflowSkeleton />}
        {!isFetchingWorkflow && (
          <div className="space-y-6 max-w-4xl mx-auto">
            <div className="space-y-2">
              <Label>
                Name <span className="text-red-500">*</span>
              </Label>
              <Input
                value={workflowName}
                onChange={(e) => setWorkflowName(e.target.value)}
                placeholder="Enter Name"
                className="lg:max-w-md"
                required
              />
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea
                value={workflowDescription}
                onChange={(e) => setWorkflowDescription(e.target.value)}
                placeholder="Enter Description"
                className="lg:max-w-lg"
              />
            </div>
            <div className="my-4 space-y-3">
              <Paragraph fontWeight="medium">Filter the Triggers</Paragraph>
              <RadioGroup
                value={filterType}
                onValueChange={(value) =>
                  setFilterType(value as TriggerFilterType)
                }
                className="flex gap-4"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem
                    value={TriggerFilterType.ALL_CASES}
                    id="all-cases"
                  />
                  <Label htmlFor="all-cases" className="cursor-pointer">
                    All Cases
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem
                    value={TriggerFilterType.FILTER_CRITERIA}
                    id="filter-criteria"
                  />
                  <Label htmlFor="filter-criteria" className="cursor-pointer">
                    Filter Criteria
                  </Label>
                </div>
              </RadioGroup>
              {filterType === TriggerFilterType.FILTER_CRITERIA && (
                <div className="mt-4">
                  <RequestRuleBuilder
                    rules={rules}
                    onChange={handleRulesChange}
                  />
                  {rules.length > 1 && (
                    <div className="my-2">
                      <CriteriaPatternEditor
                        pattern={criteriaPattern}
                        ruleCount={rules.length}
                        onChange={handlePatternChange}
                      />
                    </div>
                  )}
                </div>
              )}
            </div>
            <div className="space-y-3">
              <Paragraph fontWeight="medium">Approval Levels</Paragraph>
              <div className="space-y-3 my-2">
                {approvalLevels.map((level, index) => (
                  <div key={index} className="flex items-center gap-3">
                    <div>{level.sequence}</div>
                    <div className="flex flex-1 gap-2">
                      <SearchSelect
                        value={level.approverType || ""}
                        onValueChange={(val) =>
                          handleApproverTypeChange(index, val as ApproverType)
                        }
                        options={approverTypeOptions}
                        placeholder="Select Type"
                        className="w-1/2"
                      />
                      {level.approverType === ApproverType.MANUAL && (
                        <SearchSelect
                          value={level.userId || ""}
                          onValueChange={(val) =>
                            handleUserChange(index, val as string)
                          }
                          placeholder={
                            isUsersLoading ? "Loading users..." : "Select User"
                          }
                          options={getFilteredUserOptions(level.userId).map(
                            (u) => ({
                              ...u,
                              label: (
                                <div className="flex flex-col">
                                  <SmallText>{u.fullName}</SmallText>
                                  {u.email && (
                                    <SmallText variant="muted">
                                      {u.email}
                                    </SmallText>
                                  )}
                                </div>
                              ),
                            })
                          )}
                          disabled={isUsersLoading}
                          search
                          className="w-1/2"
                        />
                      )}
                      {/* --- Added Reporting Manager Condition --- */}
                      {level.approverType ===
                        ApproverType.REPORTING_MANAGER && (
                        <SearchSelect
                          value={String(level.submit_to_level_count || "")}
                          onValueChange={(val) =>
                            handleReportingLevelChange(index, Number(val))
                          }
                          options={reportingLevelOptions}
                          placeholder="Select Level"
                          className="w-1/2"
                        />
                      )}
                    </div>
                    {/* --- Added Note Popover --- */}
                    <NotePopover
                      initialNote={level.note || ""}
                      onSave={(note) => handleNoteSave(index, note)}
                    />
                    <DeleteButton
                      onClick={() => handleRemoveLevel(index)}
                      size="xs"
                      aria-label={`Remove level ${level.sequence}`}
                      variant="remove"
                    />
                  </div>
                ))}
              </div>
              <div className="mt-3">
                <Button
                  variant="link"
                  className="p-0 h-auto"
                  onClick={handleAddLevel}
                  type="button"
                >
                  <Plus className="h-4 w-4" />
                  Add Level
                </Button>
              </div>
            </div>
          </div>
        )}
      </FormModal>
    </div>
  );
};
export default CreateApprovalWorkflow;
