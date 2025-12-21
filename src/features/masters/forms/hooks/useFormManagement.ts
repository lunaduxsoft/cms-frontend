import { useState, useCallback } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import {
  useAddFormMutation,
  useUpdateFormMutation,
} from "@/store/workspace_settings/form-fields/formsApiSlice";
import { FormData, FormItem } from "../types/forms.types";
import { toastApi } from "@/components/toast/ToastProvider";
import { handleError } from "@/utils/shared.utils";
import { ProductKey } from "@/data/enums/shared.enums";
import {
  FormTypeList,
  useLazyGetAllFormTypesByProductQuery,
} from "@/store/workspace_settings/masterlist/formTypeApiSlice";

export const useFormManagement = (
  activeTab: ProductKey,
  onSuccess?: () => void
) => {
  const navigate = useNavigate();

  const [fetchFormTypesApi] = useLazyGetAllFormTypesByProductQuery();
  const [formTypes, setFormTypes] = useState<FormTypeList[]>([]);

  const fetchFormTypes = useCallback(async () => {
    try {
      const response = await fetchFormTypesApi(activeTab).unwrap();
      setFormTypes(response.data || []);
    } catch (error) {
      handleError(error);
    }
  }, [fetchFormTypesApi, activeTab]);

  const [addForm, { isLoading: isAdding }] = useAddFormMutation();
  const [updateForm, { isLoading: isUpdating }] = useUpdateFormMutation();

  const [updateRowData, setUpdateRowData] = useState<Partial<FormItem> | null>(
    null
  );

  const isSubmitting = isAdding || isUpdating;

  const form = useForm<FormData>({
    defaultValues: {
      name: "",
      description: "",
      form_type_ids: "",
      form_entry_type: "",
    },
  });

  const { handleSubmit, reset } = form;

  const validateForm = (data: FormData): string[] => {
    const errors: string[] = [];
    if (!data.name?.trim()) {
      errors.push("Form Name is required");
    }
    return errors;
  };

  const handleSave = async (data: FormData) => {
    if (isSubmitting) return;

    const validationErrors = validateForm(data);
    if (validationErrors.length > 0) {
      toastApi.error(validationErrors.join(", "));
      return;
    }

    try {
      const formattedData = {
        name: data.name.trim(),
        description: data.description.trim(),
        form_type_ids: Array.isArray(data.form_type_ids)
          ? data.form_type_ids
          : [data.form_type_ids],
        form_entry_type: data.form_entry_type,
        product_key: activeTab,
      };

      if (updateRowData?.id) {
        const response = await updateForm({
          id: updateRowData.id,
          ...formattedData,
        }).unwrap();
        toastApi.success(response.message || "Form updated successfully");
      } else {
        const response = await addForm(formattedData).unwrap();
        toastApi.success(response.message || "Form added successfully");

        if (response.data?.form_id) {
          navigate(
            `/workspace-settings/masters/forms/details/${response.data.form_id}`
          );
        }
      }
      onSuccess?.();
    } catch (error: any) {
      handleError(error);
    }
  };

  const openEditModal = useCallback(
    (rowData: FormItem) => {
      const formTypeId = rowData.form_types?.[0]?.id ?? "";
      reset({
        name: rowData.name || "",
        description: rowData.description || "",
        form_type_ids: formTypeId,
        form_entry_type: rowData.form_entry_type || "",
      });
      setUpdateRowData(rowData);
      return true;
    },
    [reset]
  );

  const resetForm = useCallback(() => {
    reset({
      name: "",
      description: "",
      form_type_ids: "",
      form_entry_type: "",
    });
    setUpdateRowData(null);
  }, [reset]);

  const handleNavigateToDetails = useCallback(
    (rowData: FormItem) => {
      if (rowData?.id) {
        navigate(
          `/workspace-settings/masters/forms/details/${rowData.id}?product_type=${activeTab}`
        );
      } else {
        toastApi.error(
          "Could not navigate to details, the form ID is missing."
        );
      }
    },
    [navigate]
  );

  return {
    form,
    formTypes,
    isSubmitting,
    updateRowData,
    fetchFormTypes,
    handleSave: handleSubmit(handleSave),
    openEditModal,
    resetForm,
    handleNavigateToDetails,
  };
};
