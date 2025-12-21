import { useState, useCallback } from "react";
import { useForm } from "react-hook-form";
import {
  useAddProductTypeMutation,
  useUpdateProductTypeMutation,
} from "@/store/workspace_settings/customisation/productTypesSlice";
import { handleError } from "@/utils/shared.utils";
import { ProductType } from "../types/product-type.types";
import { toastApi } from "@/components/toast/ToastProvider";

interface ProductTypeFormData {
  name: string;
  description: string;
}

export const useProductTypeForm = (onSuccess?: () => void) => {
  const [addProduct, { isLoading: isAdding }] = useAddProductTypeMutation();
  const [updateProduct, { isLoading: isUpdating }] =
    useUpdateProductTypeMutation();

  const [updateRowData, setUpdateRowData] = useState<ProductType | null>(null);
  const form = useForm<ProductTypeFormData>();
  const { handleSubmit, reset } = form;

  const isSubmitting = isAdding || isUpdating;

  const validateForm = (data: ProductTypeFormData): string[] => {
    const errors: string[] = [];
    if (!data.name?.trim()) {
      errors.push("Name is required");
    }
    return errors;
  };

  const handleSave = async (data: ProductTypeFormData) => {
    if (isSubmitting) return;

    const validationErrors = validateForm(data);
    if (validationErrors.length > 0) {
      toastApi.error(validationErrors.join(", "));
      return;
    }

    try {
      const formattedData = {
        name: data.name.trim(),
        description: data.description?.trim(),
      };

      if (updateRowData) {
        await updateProduct({
          id: updateRowData.id,
          ...formattedData,
        }).unwrap();
        toastApi.success("Product type updated successfully");
      } else {
        await addProduct(formattedData).unwrap();
        toastApi.success("Product type added successfully");
      }

      onSuccess?.();
    } catch (err) {
      handleError(err);
    }
  };

  const openEditModal = useCallback(
    (rowData: ProductType) => {
      reset({ ...rowData });
      setUpdateRowData(rowData);
      return true;
    },
    [reset]
  );

  const resetForm = useCallback(() => {
    reset({});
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
