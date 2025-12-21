import React from "react";
import { LucideGripVertical } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { SmallText, ExtraSmallText } from "@/components/ui/custom/typography";
import { DraggablePoolFieldProps } from "../types/form-details.types";

const DraggablePoolField: React.FC<DraggablePoolFieldProps> = ({
  field,
  isAlreadyAdded,
  onCheckChange,
  canWrite,
}) => {
  const handleDragStart = (e: React.DragEvent<HTMLDivElement>) => {
    if (isAlreadyAdded) {
      e.preventDefault();
      return;
    }
    e.dataTransfer.setData(
      "application/json",
      JSON.stringify({
        isFromPool: true,
        fieldData: field,
      })
    );
    e.dataTransfer.effectAllowed = "move";
  };

  const fieldClasses = `
    flex gap-2 justify-between mb-2 p-3 border rounded
    ${
      isAlreadyAdded
        ? "bg-gray-200 opacity-60 cursor-not-allowed"
        : "hover:bg-gray-100 hover:shadow-md cursor-grab"
    }
    transition-all
  `;

  return (
    <div
      draggable={!isAlreadyAdded}
      onDragStart={handleDragStart}
      className={fieldClasses}
      title={
        isAlreadyAdded
          ? `${field.name} is already in the form`
          : `Drag to add ${field.name}`
      }
    >
      <div className="flex gap-2 items-center">
        {!isAlreadyAdded && canWrite && (
          <LucideGripVertical className="text-gray-400" size={16} />
        )}
        <SmallText
          className={`text-sm select-none ${
            isAlreadyAdded ? "text-gray-500" : ""
          }`}
        >
          {field.name}{" "}
          <ExtraSmallText variant="muted" className="capitalize">
            {field.type.toLowerCase()}
          </ExtraSmallText>
        </SmallText>
      </div>
      <div onClick={(e) => e.stopPropagation()} className="flex items-center">
        <Checkbox
          id={`pool-checkbox-${field.id}`}
          checked={isAlreadyAdded}
          onCheckedChange={(isChecked: boolean) =>
            onCheckChange(isChecked, field)
          }
          disabled={!canWrite}
          aria-label={`Add or remove ${field.name}`}
        />
      </div>
    </div>
  );
};

export default DraggablePoolField;
