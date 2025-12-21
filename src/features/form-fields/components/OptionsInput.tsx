import React, { useState, useCallback, useEffect } from "react";
import { UseFormSetValue, UseFormGetValues } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { GripVertical, Plus } from "lucide-react";
import { IoWarning } from "react-icons/io5";
import DeleteButton from "@/components/ui/custom/delete-button";
import { patchRequest, putRequest } from "@/utils/api-functions";
import { toastApi } from "@/components/toast/ToastProvider";
import { handleError } from "@/utils/shared.utils";
import FieldLabel from "@/components/ui/custom/field-label";
import { cn } from "@/lib/utils";

type Option = {
  id?: string;
  name: string;
  is_active?: boolean;
};

interface OptionsInputProps {
  name: string;
  setValue: UseFormSetValue<any>;
  getValues: UseFormGetValues<any>;
  label?: string;
  required?: boolean;
  error?: any;
  optionsAsObjects?: boolean;
  updateMode?: boolean;
  onSuccessfulToggle?: () => void;
}

export const OptionsInput: React.FC<OptionsInputProps> = ({
  name,
  setValue,
  getValues,
  label = "Options",
  required = false,
  error,
  optionsAsObjects = false,
  updateMode = false,
  onSuccessfulToggle,
}) => {
  const [options, setOptions] = useState<Option[]>([]);
  const [focusedIndex, setFocusedIndex] = useState<number | null>(null);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);

  const initialValueFromProps = getValues(name);

  useEffect(() => {
    const initialValue = initialValueFromProps || [];

    if (Array.isArray(initialValue)) {
      let sorted = initialValue;

      if (
        initialValue.length &&
        initialValue[0]?.sequence_order !== undefined
      ) {
        sorted = [...initialValue].sort(
          (a: any, b: any) => a.sequence_order - b.sequence_order
        );
      }

      if (optionsAsObjects) {
        setOptions(sorted);
      } else {
        setOptions(
          sorted.map((opt: any) => ({
            name: opt.name,
            is_active: opt.is_active ?? true,
          }))
        );
      }
    }
  }, [JSON.stringify(initialValueFromProps)]);

  const updateFormValue = useCallback(
    (newOptions: Option[]) => {
      setOptions(newOptions);
      const valueToSet = optionsAsObjects
        ? newOptions
        : newOptions.map((opt) => opt.name);
      setValue(name, valueToSet, { shouldValidate: true, shouldDirty: true });
    },
    [setValue, name, optionsAsObjects]
  );

  const handleAddOption = () => {
    updateFormValue([...options, { name: "", is_active: true }]);
  };

  const handleRemoveOption = (index: number) => {
    updateFormValue(options.filter((_, i) => i !== index));
  };

  const handleOptionChange = (index: number, value: string) => {
    const updated = [...options];
    updated[index] = { ...updated[index], name: value };
    updateFormValue(updated);
  };

  const handleReorder = async (optionId: string, newOrder: number) => {
    try {
      const payload = {
        id: optionId,
        sequence_order: newOrder,
      };

      const response = await putRequest(`/field/option/reorder`, payload);

      if (!response.success) {
        toastApi.error(response?.data?.message || "Failed to reorder option.");
      }
    } catch (error: any) {
      handleError(error);
    }
  };

  const handleDragStart = (index: number) => {
    setDraggedIndex(index);
  };

  const handleDragEnter = (index: number) => {
    if (draggedIndex === null || draggedIndex === index) return;
    const updated = [...options];
    const [moved] = updated.splice(draggedIndex, 1);
    updated.splice(index, 0, moved);
    setDraggedIndex(index);
    updateFormValue(updated);
  };

  const handleDragEnd = async () => {
    if (draggedIndex === null) return;

    const option = options[draggedIndex];

    if (option?.id) {
      const newOrder = draggedIndex + 1;
      await handleReorder(option.id, newOrder);
    }

    setDraggedIndex(null);
  };

  const handleToggleOption = async (
    optionId: string,
    currentState: boolean
  ) => {
    try {
      const response = await patchRequest(`/field/option/toggle-status`, {
        ids: [optionId],
      });

      if (response.success) {
        toastApi.success(response?.data?.message || "Option state updated!");
        setValue(
          "options",
          getValues("options").map((opt: any) =>
            opt.id === optionId ? { ...opt, is_active: !currentState } : opt
          )
        );
        onSuccessfulToggle?.();
      } else {
        toastApi.error(response?.data?.message || "Failed to update option.");
      }
    } catch (error: any) {
      handleError(error);
    }
  };

  return (
    <div className="space-y-2">
      <FieldLabel showStar={required}>{label}</FieldLabel>

      <div className="space-y-2 mt-1">
        {options.map((option, index) => {
          const isFocused = focusedIndex === index;

          return (
            <div
              key={option.id || index}
              draggable
              onDragStart={() => handleDragStart(index)}
              onDragEnter={() => handleDragEnter(index)}
              onDragEnd={handleDragEnd}
              className={cn(
                "flex items-center p-0 p-2 rounded-md border transition-all",
                draggedIndex === index && "bg-gray-100 opacity-70",
                isFocused && "ring-1 ring-primary border-primary"
              )}
            >
              <GripVertical
                size={18}
                className="text-gray-400 cursor-grab flex-shrink-0 touch-none"
                aria-label="Drag to reorder"
              />
              <input
                value={option.name}
                onFocus={() => setFocusedIndex(index)}
                onBlur={() => setFocusedIndex(null)}
                onChange={(e) => handleOptionChange(index, e.target.value)}
                placeholder={`Option ${index + 1}`}
                className="flex-1 p-0 px-2 border-0 shadow-none outline-none focus:outline-none focus:ring-0 text-sm"
              />

              {updateMode && option.id ? (
                <Switch
                  checked={Boolean(option.is_active)}
                  onCheckedChange={() =>
                    handleToggleOption(option.id!, option.is_active ?? false)
                  }
                />
              ) : (
                <DeleteButton
                  onClick={() => handleRemoveOption(index)}
                  size="sm"
                  variant="remove"
                />
              )}
            </div>
          );
        })}

        <Button
          type="button"
          variant="link"
          size="sm"
          onClick={handleAddOption}
        >
          <Plus className="mr-2 h-4 w-4" /> Add Option
        </Button>
      </div>

      {error && (
        <p className="flex items-center gap-1 text-red-500 text-xs mt-2 ml-1 capitalize">
          <IoWarning /> {error.message}
        </p>
      )}
    </div>
  );
};
