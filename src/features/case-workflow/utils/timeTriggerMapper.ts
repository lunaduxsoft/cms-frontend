import { WorkflowAction } from "@/data/interfaces/workflow.interface";
import { TatType } from "../types/case-workflow.types";

export function mapActionsForSubmit(actions: WorkflowAction[]) {
  return actions.map((a) => ({
    ...a,
    notify_assigned_user: Boolean(a.notify_assigned_user),
    notify_department_head: Boolean(a.notify_department_head),
  }));
}

export function buildPayload(params: {
  id?: string;
  name: string;
  description: string;
  nextSequenceOrder?: number;
  actions: WorkflowAction[];
  tatType: TatType;
  triggerType: "TAT" | "FORM_FIELD";
  tatOffsetDirection: string;
  tatOffsetDays: number;
  selectedFormTypeId: string;
  selectedFormNameId: string;
  formFieldId: string;
}) {
  const {
    id,
    name,
    description,
    nextSequenceOrder,
    actions,
    tatType,
    triggerType,
    tatOffsetDirection,
    tatOffsetDays,
    selectedFormTypeId,
    selectedFormNameId,
    formFieldId,
  } = params;

  const basePayload = {
    name,
    description,
    sequence_order: id ? undefined : nextSequenceOrder,
    rule_actions: actions,
    tat_type: tatType,
  };

  if (triggerType === "TAT") {
    return {
      ...basePayload,
      tat_offset_direction: tatOffsetDirection,
      tat_offset_days: tatOffsetDays,
      form_type_id: null,
      form_id: null,
      form_field_id: null,
      form_field_offset_days: null,
      form_field_offset_direction: null,
      ...(id ? { isUpdated: true } : {}),
    };
  }

  return {
    ...basePayload,
    tat_offset_direction: null,
    tat_offset_days: null,
    form_type_id: selectedFormTypeId,
    form_id: selectedFormNameId,
    form_field_id: formFieldId,
    form_field_offset_days: tatOffsetDays,
    form_field_offset_direction: tatOffsetDirection,
    ...(id ? { isUpdated: true } : {}),
  };
}
