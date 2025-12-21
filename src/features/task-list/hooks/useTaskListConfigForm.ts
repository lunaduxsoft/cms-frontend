import { useState, useCallback } from "react";
import { useForm } from "react-hook-form";
import {
  TaskListConfig,
  useAddTaskListConfigMutation,
  useUpdateTaskListConfigMutation,
  useLazyGetTaskListConfigByIdQuery,
} from "@/store/workspace_settings/modules/taskListModuleApiSlice";
import { handleError } from "@/utils/shared.utils";
import { toastApi } from "@/components/toast/ToastProvider";

export interface TaskListConfigFormData {
  name: string;
  description?: string;
  form_type_id: string;
  form_id: string;
  group_id: string;
}

export const useTaskListConfigForm = (onSuccess?: () => void) => {
  const form = useForm<TaskListConfigFormData>({ mode: "onChange" });
  const [addTaskListConfig, { isLoading: isAdding }] =
    useAddTaskListConfigMutation();
  const [updateTaskListConfig, { isLoading: isUpdating }] =
    useUpdateTaskListConfigMutation();
  const [triggerGetTaskListConfigById] = useLazyGetTaskListConfigByIdQuery();

  const [updateRowData, setUpdateRowData] = useState<TaskListConfig | null>(
    null
  );

  const { handleSubmit, reset, formState, getValues } = form;
  const isSubmitting = isAdding || isUpdating;

  const validateForm = (data: TaskListConfigFormData): string[] => {
    const errors: string[] = [];
    if (!data.name?.trim()) errors.push("Name is required");
    if (!data.form_type_id) errors.push("Form Type is required");
    if (!data.form_id) errors.push("Form Name is required");
    if (!data.group_id) errors.push("Group is required");
    return errors;
  };

  const handleSave = async (data: TaskListConfigFormData) => {
    if (isSubmitting) return;

    const validationErrors = validateForm(data);
    if (validationErrors.length > 0) {
      toastApi.error(validationErrors.join(", "));
      return;
    }

    try {
      if (updateRowData) {
        const dirtyFields = formState.dirtyFields;
        const currentValues = getValues();
        const updatedPayload: Partial<TaskListConfigFormData> = {};
        (Object.keys(dirtyFields) as (keyof TaskListConfigFormData)[]).forEach(
          (key) => {
            updatedPayload[key] = currentValues[key];
          }
        );

        if (Object.keys(updatedPayload).length === 0) {
          toastApi.info("No changes detected.");
          return;
        }

        await updateTaskListConfig({
          id: updateRowData.id,
          ...updatedPayload,
        }).unwrap();

        toastApi.success("Task list configuration updated successfully");
      } else {
        const payload = {
          name: data.name.trim(),
          description: data.description?.trim(),
          form_type_id: data.form_type_id,
          form_id: data.form_id,
          group_id: data.group_id,
        };

        await addTaskListConfig(payload).unwrap();
        toastApi.success("Task list configuration added successfully");
      }

      onSuccess?.();
    } catch (err) {
      handleError(err);
    }
  };

  const openEditModal = useCallback(
    async (rowData: any) => {
      try {
        const response = await triggerGetTaskListConfigById(
          rowData.id
        ).unwrap();
        const data = response.data;
        if (!data) {
          toastApi.error("No data found for the selected configuration");
          return false;
        }
        reset(
          {
            name: data.name || "",
            description: data.description || "",
            form_type_id: data.form_type_id || "",
            form_id: data.form_id || "",
            group_id: data.group_id || "",
          },
          { keepDirty: false }
        );

        setUpdateRowData(data);
        return true;
      } catch (err) {
        handleError(err);
        toastApi.error("Failed to fetch task list configuration details");
        return false;
      }
    },
    [triggerGetTaskListConfigById, reset]
  );

  const resetForm = useCallback(() => {
    reset(
      {
        name: "",
        description: "",
        form_type_id: "",
        form_id: "",
        group_id: "",
      },
      { keepDirty: false }
    );

    setUpdateRowData(null);
  }, [reset]);

  return {
    form,
    isSubmitting,
    updateRowData,
    handleSave: handleSubmit(handleSave),
    openEditModal,
    resetForm,
  };
};
