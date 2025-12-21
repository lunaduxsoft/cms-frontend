import React from "react";
import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { Checkbox } from "@/components/ui/checkbox";
import { LucideGripVertical } from "lucide-react";

interface DraggableFieldItemProps {
  field: { id: string; name: string };
  isSelected: boolean;
  onCheckboxChange: (fieldId: string) => void;
}

const DraggableFieldItem: React.FC<DraggableFieldItemProps> = ({
  field,
  isSelected,
  onCheckboxChange,
}) => {
  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({
      id: `draggable-${field.id}`,
      data: {
        fieldId: field.id,
        origin: "leftPanel",
        name: field.name,
      },
    });

  const style = {
    transform: CSS.Translate.toString(transform),
    opacity: isDragging ? 0.5 : 1,
    zIndex: isDragging ? 100 : "auto",
  };

  const handleCheckboxClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onCheckboxChange(field.id);
  };
  const handleLabelClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onCheckboxChange(field.id);
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="flex gap-2 items-center p-2 rounded hover:bg-gray-100 relative bg-white mb-1 border" // Added background and border for visibility when dragging
    >
      <span
        {...listeners}
        {...attributes}
        className="cursor-grab touch-none p-1"
      >
        <LucideGripVertical size={16} />
      </span>
      <Checkbox
        id={field.id}
        checked={isSelected}
        onClick={handleCheckboxClick}
        className="cursor-pointer"
      />
      <label
        htmlFor={field.id}
        onClick={handleLabelClick}
        className="text-sm cursor-pointer select-none flex-grow"
      >
        {field.name}
      </label>
    </div>
  );
};

export default DraggableFieldItem;
