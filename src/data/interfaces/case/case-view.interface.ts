import { PaginationState } from "@tanstack/react-table";
import React from "react";
import {
  UseFormRegister,
  Control,
  FieldErrors,
  UseFormGetValues,
  UseFormSetError,
  UseFormClearErrors,
} from "react-hook-form";

export interface FormFieldDetail {
  id: string;
  name: string;
  sequence_order: number;
  field: {
    type: string;
    options?: { id: string; name: string }[];
  } | null;
  submittedValue: string | number | boolean | null;
}

export interface Page {
  id: string;
  sequence_order: number;
  formFields: any[];
}

export interface FormDetail {
  id: string;
  name: string;
  pages: Page[];
  form_entry_type: "SINGLE" | "MULTIPLE";
}

export interface CaseFormMappingItem {
  id: string;
  sequence_order: number;
  form: FormDetail;
}

export interface InnerDataContent {
  case_id: string;
  form_type_id: string;
  case_form_mapping: CaseFormMappingItem[];
}

export interface FetchedDataStructure {
  success: boolean;
  data: {
    statusCode: number;
    message: string;
    data: InnerDataContent[];
    timestamp: string;
  };
}

export interface AccordionFormItem {
  accordionKey: string;
  formId: string;
  formName: string;
  formMappingId: string;
  sequenceOrder: number;
  formDetails: FormDetail;
  formTypeId: string;
  cfm_id: string;
}

export interface FMR2Props {
  formTypeObjects: any[];
  caseId: string;
  onSingleFormDetected: (
    info: { formEntryType: "SINGLE" | "MULTIPLE" } | null
  ) => void;
  canWrite: boolean;
  onInteractionChange?: (isDirty: boolean) => void;
}

export interface FMR2Ref {
  handlePrimaryAction: () => void;
  handleBulkUploadAction: () => void;
  handleRefresh: () => void;
}

export interface SubmittedFormData {
  id: string;
  submitted_at: string;
  form_fields: {
    id: string;
    name: string;
    value: string | number | boolean | null;
    field_type: string;
  }[];
  columns: string[];
  rows: { [key: string]: any; form_submission_id: string }[];
  form_submission_id: string;
}

export interface SubmittedFormRow {
  form_submission_id: string;
  [key: string]: any;
}

export interface ContentDisplayModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  content: string;
}

export interface AccordionItemProps {
  itemKey: string;
  label: string;
  children: React.ReactNode;
  isLoadingItem: boolean;
  errorItem: string | null;
  isOpen: boolean;
  toggleAccordion: (key: string) => void;
  onAddNew: (
    e: React.MouseEvent,
    formTypeId: string,
    formIdToFetch: string
  ) => void;
  currentFormId: string;
  cfm_id: string;
}

export interface SubmittedFormsTableProps {
  cfm_id: string;
  caseId: string | null;
  fetchSubmittedForms: (
    caseId: string,
    cfm_id: string,
    pagination: PaginationState
  ) => Promise<void>;
  submittedFormsData: {
    [key: string]: {
      forms: SubmittedFormData[];
      pagination: any;
    };
  };
  submittedFormsLoading: { [key: string]: boolean };
  submittedFormsError: { [key: string]: string | null };
  onRowClick: any;
  formTypeId: string;
  formSchemaHeaders?: string[];
  tablePagination: Record<string, PaginationState>;
  setTablePagination: React.Dispatch<
    React.SetStateAction<Record<string, PaginationState>>
  >;
}

export interface FormModalProps {
  isOpen: boolean;
  onClose: () => void;
  formName: string;
  processedForms: Page[];
  modalFormLoading: boolean;
  modalFormError: string | null;
  isSubmitting: boolean;
  onSubmit: (data: any) => Promise<void>;
  register: UseFormRegister<any>;
  control: Control<any>;
  errors: FieldErrors<any>;
  getValues: UseFormGetValues<any>;
  setValue: any;
  initialData?: { [key: string]: any } | null;
  trigger: any;
  watchedValues: any;
  uploadedFiles: Record<string, File[]>;
  setUploadedFiles: React.Dispatch<
    React.SetStateAction<Record<string, File[]>>
  >;
  onDocumentDeleted?: () => void;
  onAttachmentDeleted?: (fieldId: string, attachmentId: string) => void;
  fileInputRefs?: React.MutableRefObject<
    Record<string, HTMLInputElement | null>
  >;
  caseId?: string;
  setError?: UseFormSetError<any>;
  clearErrors?: UseFormClearErrors<any>;
}
export interface Remark {
  id: string;
  remark: string;
  created: {
    id: string;
    first_name: string;
    middle_name: string;
    last_name: string;
  };
  created_at: string;
}
