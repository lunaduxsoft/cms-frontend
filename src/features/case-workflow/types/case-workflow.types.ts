import React from "react";
import { TatType, NotificationActionType } from "@/data/enums/workflows.enums";
import { WorkflowAction } from "@/data/interfaces/workflow.interface";
import { FormName, MasterDataItem } from "@/data/interfaces/shared.interface";

export type TriggerType = "TAT" | "FORM_FIELD";

export enum RulesOperator {
  IS_ANY_OF = "IS_ANY_OF",
  IS_NOT_ANY_OF = "IS_NOT_ANY_OF",
}

export const BEFORE_AFTER_OPTIONS = [
  { value: "BEFORE", label: "Before" },
  { value: "AFTER", label: "After" },
  { value: "ON", label: "On" },
] as const;

export const whenConditionOperatorOptions = [
  { id: RulesOperator.IS_ANY_OF, name: "Is Any Of" },
  { id: RulesOperator.IS_NOT_ANY_OF, name: "Is Not Any Of" },
];

export const actionOptions = [
  { value: "send_email", label: "Send Email" },
  { value: "send_notifications", label: "Send Notifications" },
];

export interface TimeTriggerRuleBuilderProps {
  onClose?: () => void;
  id?: string;
  nextSequenceOrder?: number;
  canWrite: boolean;
}

export interface UseTimeTriggerState {
  tatType: TatType | "";
  workflowName: string;
  workflowDescription: string;
  actions: WorkflowAction[];
  isLoading: boolean;
  isSubmitting: boolean;

  triggerType: TriggerType | "";
  selectedFormTypeId: string;
  selectedFormNameId: string;
  formFieldId: string;

  loadingFormNames: boolean;
  loadingFormFields: boolean;
  dynamicFormNames: FormName[];
  dynamicFormFields: any[];

  tatOffsetDirection: string;
  tatOffsetDays: number | undefined;

  whenConditionOperator: RulesOperator | "";
  selectedStatuses: string[];

  formTypes: MasterDataItem[];
}

export type SetState<T> = React.Dispatch<React.SetStateAction<T>>;

export { TatType, NotificationActionType };

export interface CaseWorkflowRule {
  id?: string;
  sequence_order: number;
  logical_operator: string;
  column_name?: string;
  operator: string;
  values: string[];
  selected_values_display?: { id: string; name: string }[];
  rule_type?: string;
}
