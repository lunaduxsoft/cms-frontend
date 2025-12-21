import { useForm } from "react-hook-form";
import { useState } from "react";
import {
  useAddDepartmentGroupMutation,
  useLazyGetDepartmentGroupByIdQuery,
  useUpdateDepartmentGroupMutation,
} from "@/store/workspace_settings/team/departmentGroupSlice";
import { changeEmptyToNull, handleError } from "@/utils/shared.utils";
import {
  DepartmentGroup,
  DepartmentGroupDetail,
} from "../types/department-groups.types";
import { toastApi } from "@/components/toast/ToastProvider";

interface FormData {
  name: string;
  description: string;
  group_head_id: string;
}

export const useDepartmentGroupForm = (
  departmentGroups: DepartmentGroup[],
  onSuccess?: () => void
) => {
  const [addDepartmentGroup, { isLoading: isAdding }] =
    useAddDepartmentGroupMutation();
  const [updateDepartmentGroup, { isLoading: isUpdating }] =
    useUpdateDepartmentGroupMutation();
  const [triggerFetchById] = useLazyGetDepartmentGroupByIdQuery();

  const [updateRowData, setUpdateRowData] =
    useState<DepartmentGroupDetail | null>(null);

  const form = useForm<FormData>();
  const { handleSubmit, reset, formState } = form;

  const isSubmitting = isAdding || isUpdating;

  const validateForm = (data: FormData): string[] => {
    const errors: string[] = [];

    if (!data.name?.trim()) {
      errors.push("Department group name is required");
    }

    const isDuplicate = departmentGroups.some((group) => {
      const isSameName =
        group.name.toLowerCase() === data.name.trim().toLowerCase();
      return updateRowData
        ? group.id !== updateRowData.id && isSameName
        : isSameName;
    });

    if (isDuplicate) {
      errors.push("A department group with this name already exists.");
    }

    return errors;
  };

  const handleSave = async (data: FormData) => {
    if (isSubmitting) return;

    const validationErrors = validateForm(data);
    if (validationErrors.length > 0) {
      toastApi.error(validationErrors.join("\n"));
      return;
    }

    try {
      let message: string;

      if (updateRowData) {
        const { dirtyFields } = formState;
        if (Object.keys(dirtyFields).length === 0) {
          toastApi.info("No changes were made.");
          onSuccess?.();
          return;
        }
        const rawPayload: Partial<FormData> = {};
        if (dirtyFields.name) {
          rawPayload.name = data.name?.trim();
        }
        if (dirtyFields.description) {
          rawPayload.description = data.description?.trim();
        }
        if (dirtyFields.group_head_id) {
          rawPayload.group_head_id = data.group_head_id;
        }
        const payload = changeEmptyToNull(rawPayload);
        await updateDepartmentGroup({
          id: updateRowData.id,
          ...payload,
        }).unwrap();
        message = "Department group updated successfully";
      } else {
        const rawPayload = {
          name: data?.name?.trim(),
          description: data?.description?.trim(),
          group_head_id: data?.group_head_id,
        };
        const payload = changeEmptyToNull(rawPayload);
        await addDepartmentGroup(payload).unwrap();
        message = "Department group added successfully";
      }

      toastApi.success(message);
      onSuccess?.();
    } catch (err) {
      handleError(err);
    }
  };

  const openEditModal = async (id: string) => {
    try {
      const { data: fetchedGroup, isSuccess } = await triggerFetchById(id);
      if (isSuccess && fetchedGroup) {
        const formDataToReset = {
          name: fetchedGroup.name,
          description: fetchedGroup.description,
          group_head_id: (fetchedGroup as any).group_head?.id || null,
        };

        reset(formDataToReset);
        setUpdateRowData(fetchedGroup as DepartmentGroupDetail);
        return true;
      }
      toastApi.error("Failed to fetch department group details.");
      return false;
    } catch (err) {
      handleError(err);
      return false;
    }
  };

  const resetForm = () => {
    reset({});
    setUpdateRowData(null);
  };

  return {
    form,
    isSubmitting,
    updateRowData,
    handleSave: handleSubmit(handleSave),
    openEditModal,
    resetForm,
  };
};
