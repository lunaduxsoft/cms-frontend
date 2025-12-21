import React from "react";
import { GripVertical } from "lucide-react";
import { twMerge } from "tailwind-merge";

interface ItemData {
  id: string;
  name: string;
  description?: string;
}

interface DraggableListItemProps<T extends ItemData> {
  data: T;
  index: number;
  canWrite: boolean;
  isSubmitting: boolean;
  onDragStart: (e: React.DragEvent<HTMLElement>, index: number) => void;
  onDragOver: (e: React.DragEvent<HTMLElement>, index: number) => void;
  onDrop: (e: React.DragEvent<HTMLElement>, index: number) => void;
  onDragEnd: () => void;
  onItemClick: (item: T) => void;
  actions?: React.ReactNode;
  className?: string;
  draggedItemIndex: number | null;
  dragOverIndex: number | null;
  draggable?: boolean;
}

export const DraggableListItem = <T extends ItemData>({
  data,
  index,
  canWrite,
  isSubmitting,
  onDragStart,
  onDragOver,
  onDrop,
  onDragEnd,
  onItemClick,
  actions,
  className,
  draggedItemIndex,
  dragOverIndex,
  draggable = true,
}: DraggableListItemProps<T>) => {
  const baseClasses =
    "border rounded-sm mb-2 p-4 flex items-center justify-between hover:bg-gray-50 transition-all duration-150";

  const isDragging = draggedItemIndex === index;
  const isDragOver = dragOverIndex === index;

  return (
    <div
      key={data.id}
      draggable={canWrite && !isSubmitting}
      onDragStart={(e) => onDragStart(e, index)}
      onDragOver={(e) => onDragOver(e, index)}
      onDrop={(e) => onDrop(e, index)}
      onDragEnd={onDragEnd}
      onDragLeave={(e) => onDragOver(e, -1)}
      className={twMerge(
        baseClasses,
        className,
        isDragOver && "drag-over-active",
        isDragging && "dragging-item"
      )}
    >
      <div className="flex items-center flex-grow mr-4 min-w-0">
        {canWrite && draggable && (
          <GripVertical
            size={20}
            className="text-gray-400 mr-3 cursor-grab flex-shrink-0"
            aria-label="Drag to reorder"
          />
        )}
        <div
          className="flex-grow cursor-pointer"
          onClick={() => canWrite && !isSubmitting && onItemClick(data)}
        >
          <h3 className="text-sm text-primary truncate">{data.name}</h3>
          {data.description && (
            <p className="text-xs text-gray-500 max-w-[90%] truncate">
              {data.description}
            </p>
          )}
        </div>
      </div>

      <div className="flex items-center flex-shrink-0 space-x-2">{actions}</div>
    </div>
  );
};
