import React, { memo } from "react";
import { Move, ListChecks } from "lucide-react";
import { Paragraph, SmallText } from "@/components/ui/custom/typography";
import SubFormSortableItem from "./SubFormSortableItem";
import { FormField, FieldProperties } from "../../types/form-details.types";
import { FormFieldType } from "@/data/enums/form-fields.enums";

interface SelectedFieldsListProps {
  filteredSelectedFormFields: FormField[];
  rightPanelSearchTerm: string;
  onDrop: (e: React.DragEvent<HTMLDivElement>) => void;
  onDragOver: (e: React.DragEvent<HTMLDivElement>) => void;
  setEditableField: (field: any) => void;
  handleDeleteFormField: (id: string) => Promise<void>;
  handleReorderFormField: (movedId: string, targetId: string) => Promise<void>;
  addFieldToForm: (
    id: string,
    name: string,
    sequence?: number,
    properties?: FieldProperties,
    type?: FormFieldType
  ) => Promise<void>;
  draggedItem: string | null;
  setDraggedItem: (id: string | null) => void;
  canWrite: boolean;
  handleToggleActiveStatus: (id: string, currentState: boolean) => void;
  handleQuickViewToggle: (id: string, enabled: boolean) => Promise<void>;
  handleMandatoryToggle: (id: string, enabled: boolean) => Promise<void>;
  handleQuickAddToggle: (id: string, enabled: boolean) => Promise<void>;
}

const SelectedFieldsList = memo(
  ({
    filteredSelectedFormFields,
    rightPanelSearchTerm,
    onDrop,
    onDragOver,
    setEditableField,
    handleDeleteFormField,
    handleReorderFormField,
    addFieldToForm,
    draggedItem,
    setDraggedItem,
    canWrite,
    handleToggleActiveStatus,
    handleQuickViewToggle,
    handleMandatoryToggle,
    handleQuickAddToggle,
  }: SelectedFieldsListProps) => {
    // This component will re-render when filteredSelectedFormFields changes
    // But it is now isolated from the Parent and the Left Panel.

    return (
      <div
        onDrop={onDrop}
        onDragOver={onDragOver}
        className="flex-1 overflow-y-auto pt-4"
      >
        {filteredSelectedFormFields?.length > 0 ? (
          <div className="space-y-0">
            {filteredSelectedFormFields.map((fieldInstance) => (
              <SubFormSortableItem
                key={fieldInstance.id}
                field={fieldInstance}
                setEditableField={setEditableField}
                handleDeleteFormField={handleDeleteFormField}
                handleReorderFormField={handleReorderFormField}
                addFieldToForm={addFieldToForm}
                draggedItem={draggedItem}
                setDraggedItem={setDraggedItem}
                canWrite={canWrite}
                handleToggleActiveStatus={handleToggleActiveStatus}
                handleQuickViewToggle={handleQuickViewToggle}
                handleMandatoryToggle={handleMandatoryToggle}
                handleQuickAddToggle={handleQuickAddToggle}
              />
            ))}
          </div>
        ) : rightPanelSearchTerm ? (
          <p className="text-sm text-gray-500 px-8">
            No fields found matching "{rightPanelSearchTerm}".
          </p>
        ) : (
          <div className="text-center py-10 mt-4 mx-8 border-2 border-dashed border-muted/30 rounded-lg">
            <Move size={48} className="mx-auto text-muted/50 mb-3" />
            <Paragraph variant="muted">No Fields Selected</Paragraph>
            <SmallText
              variant="muted"
              className="flex items-center justify-center gap-1"
            >
              <ListChecks size={14} className="text-muted/50" />
              Drag and drop fields here from the left panel
            </SmallText>
          </div>
        )}
      </div>
    );
  }
);

export default SelectedFieldsList;
