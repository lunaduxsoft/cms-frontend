import { useState, useCallback, useRef } from "react";
import { useForm } from "react-hook-form";
import { handleError } from "@/utils/shared.utils";
import { toastApi } from "@/components/toast/ToastProvider";
import {
  useAddTrainingMaterialMutation,
  useDeleteTrainingMaterialDocumentMutation,
  useUpdateTrainingMaterialMutation,
} from "@/store/workspace_settings/training-materials/trainingMaterialsApiSlice";

interface TrainingMaterialsFormData {
  name: string;
  description: string;
}

export const useTrainingMaterialsForms = (onSuccess?: () => void) => {
  const [addTrainingMaterial, { isLoading: isAdding }] =
    useAddTrainingMaterialMutation();
  const [updateTrainingMaterial, { isLoading: isUpdating }] =
    useUpdateTrainingMaterialMutation();
  const [deleteTrainingMaterialDocument] =
    useDeleteTrainingMaterialDocumentMutation();
  const [updateRowData, setUpdateRowData] = useState<any | null>(null);
  const form = useForm<TrainingMaterialsFormData>();
  const fileInputRefs = useRef<Record<string, HTMLInputElement | null>>({});
  const [uploadedFiles, setUploadedFiles] = useState<Record<string, File[]>>(
    {}
  );
  const { handleSubmit, reset } = form;

  const isSubmitting = isAdding || isUpdating;

  const handleSave = async (data: TrainingMaterialsFormData) => {
    const formData = new FormData();

    formData.append("name", data.name.trim());
    formData.append("description", data.description?.trim() || "");

    (uploadedFiles.attachments || []).forEach((file) =>
      formData.append("attachments", file)
    );

    try {
      if (updateRowData) {
        await updateTrainingMaterial({
          id: updateRowData.id,
          formData,
        }).unwrap();
      } else {
        await addTrainingMaterial(formData).unwrap();
      }

      toastApi.success("Training Material saved");
      onSuccess?.();
    } catch (err) {
      handleError(err);
    }
  };

  const openEditModal = useCallback(
    (rowData: any) => {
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

  const handleDeleteDocument = async (fileId: string) => {
    try {
      await deleteTrainingMaterialDocument(fileId).unwrap();

      setUpdateRowData((prev: any) => ({
        ...prev,
        training_documents: prev.training_documents.filter(
          (d: any) => d.id !== fileId
        ),
      }));

      toastApi.success("Document deleted");
    } catch (err) {
      toastApi.error("Failed to delete document");
    }
  };

  return {
    form,
    isSubmitting,
    updateRowData,
    fileInputRefs,
    uploadedFiles,
    setUploadedFiles,
    handleSave: handleSubmit(handleSave),
    openEditModal,
    resetForm,
    handleDeleteDocument,
  };
};
