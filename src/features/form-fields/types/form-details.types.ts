import { FormFieldType } from "@/data/enums/form-fields.enums";

export interface Field {
  id: string;
  name: string;
  type: string;
  options: ApiFieldOption[];
}

export interface FormField {
  id: string;
  name: string;
  field: Field | null;
  form_field_type: string | null;
  sequence_order: number;
  isQuickAddEnabled?: boolean;
  isQuickViewEnabled?: boolean;
  validation_rules: string | object;
  updated_at: string;
  sub_form_id?: string;
  is_active: boolean;
  is_quick_view: false;
}

export interface FormData {
  id: string;
  name: string;
  pages: Array<{
    id: string;
    formFields: FormField[];
  }>;
}

export interface ValidationRules {
  mandatory?: boolean;
  required?: boolean;
  disable?: boolean;
}

export interface FieldProperties {
  isMandatory?: boolean;
  disable?: boolean;
  enableQuickAdd?: boolean;
  isInternalFormField?: boolean;
}

export interface ApiFieldOption {
  id: string;
  name: string;
  value: string;
  label: string;
}

export interface ApiField {
  id: string;
  name: string;
  field: {
    name: string;
    type: string;
    options: ApiFieldOption[];
  };
  sequence_order: number;
  validation_rules: string | object;
  updated_at: string;
}

export interface RightTabsProps {
  activeRightTab: any;
  setActiveRightTab: (tab: any) => void;
  formType: string;
}

export interface DraggablePoolFieldProps {
  field: Field;
  isAlreadyAdded: boolean;
  onCheckChange: (isChecked: boolean, field: Field) => void;
  canWrite: boolean;
}

export interface SortableItemProps {
  field: FormField;
  onSaveTitle: (currentOrder: number, title: string) => Promise<void>;
  handleSaveSubForm: (data: {
    name: string;
    description: string;
    sequenceOrder: number;
  }) => Promise<boolean>;
  visibleSectionInputId: string | null;
  setVisibleSectionInputId: (id: string | null) => void;
  setEditableField: (field: FormField) => void;
  setEditSection: (field: FormField) => void;
  setEditSubForm: (field: FormField) => void;
  handleDeleteFormField: (id: string) => Promise<boolean>;
  handleDeleteSubForm: (id: string) => Promise<void>;
  handleReorderFormField: (movedId: string, targetId: string) => Promise<void>;
  addFieldToForm: (
    masterFieldId: string,
    name: string,
    sequence?: number,
    properties?: FieldProperties,
    form_field_type?: FormFieldType
  ) => Promise<void>;
  draggedItem: string | null;
  setDraggedItem: (id: string | null) => void;
  canWrite: boolean;
  handleToggleActiveStatus: (id: string, currentState: boolean) => void;
  handleQuickViewToggle: (id: string, enabled: boolean) => Promise<void>;
  handleMandatoryToggle: (id: string, enabled: boolean) => Promise<void>;
  handleQuickAddToggle: (id: string, enabled: boolean) => Promise<void>;
}

export interface SubFormSortableItemProps {
  field: FormField;
  setEditableField: (field: FormField) => void;
  handleDeleteFormField: (id: string) => Promise<void>;
  handleReorderFormField: (movedId: string, targetId: string) => Promise<void>;
  addFieldToForm: (
    masterFieldId: string,
    name: string,
    sequence?: number,
    properties?: FieldProperties
  ) => Promise<void>;
  draggedItem: string | null;
  setDraggedItem: (id: string | null) => void;
  canWrite: boolean;
  handleToggleActiveStatus: (id: string, currentState: boolean) => void;
  handleQuickViewToggle: (id: string, enabled: boolean) => Promise<void>;
  handleMandatoryToggle: (id: string, enabled: boolean) => Promise<void>;
  handleQuickAddToggle: (id: string, enabled: boolean) => Promise<void>;
}
