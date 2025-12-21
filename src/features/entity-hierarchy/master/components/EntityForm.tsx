import React from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { EntityFormProps } from "../../types/entity-hierarchy.types";
import SheetModal from "@/components/ui/custom/sheet-modal";

const EntityForm: React.FC<EntityFormProps> = ({
  isOpen,
  isEditMode,
  entityName,
  selectedLevelTitle,
  isLoading,
  onClose,
  onEntityNameChange,
  onSave,
}) => {
  const title = `${isEditMode ? "Edit" : "Add New"} ${selectedLevelTitle}`;
  return (
    <SheetModal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      onCancel={onClose}
      onSave={onSave}
    >
      <div className="p-6">
        <Label htmlFor="name">Name</Label>
        <Input
          id="name"
          placeholder="Enter name"
          value={entityName}
          onChange={(e) => onEntityNameChange(e.target.value)}
          className="col-span-3"
          disabled={isLoading}
        />
      </div>
    </SheetModal>
  );
};

export default EntityForm;
