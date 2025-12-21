import React from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { EntityLevelItemProps } from "../../types/entity-hierarchy.types";

const EntityLevelItem: React.FC<EntityLevelItemProps> = ({
  index,
  level,
  canWrite,
  checkboxDisabled,
  inputDisabled,
  onCheckboxChange,
  onNameChange,
}) => {
  const levelNumber = index + 1;
  const checkboxId = `level-checkbox-${levelNumber}`;
  const inputId = `level-input-${levelNumber}`;

  return (
    <div className="flex flex-col space-y-2">
      <div className="flex items-center space-x-2">
        <Checkbox
          id={checkboxId}
          checked={level.is_active}
          onCheckedChange={() => onCheckboxChange(index)}
          disabled={!canWrite || checkboxDisabled}
        />
        <Label
          htmlFor={checkboxId}
          className="text-sm font-medium leading-none"
        >
          Level {levelNumber}
        </Label>
      </div>
      <Input
        id={inputId}
        type="text"
        placeholder="Enter name"
        value={level.name}
        onChange={(e) => onNameChange(index, e.target.value)}
        className="w-full ml-6"
        disabled={!canWrite || inputDisabled}
      />
    </div>
  );
};

export default EntityLevelItem;
