import { useEffect, useState, useCallback, useRef } from "react";
import { useForm } from "react-hook-form";
import {
  useAddInvestigationMutation,
  useGetInvestigationConfigQuery,
  useGetInvestigationQuery,
  useUpdateInvestigationMutation,
  useUploadFallbackInvestigationDocumentMutation,
} from "@/store/workspace_settings/customisation/investigationApiSlice";
import { useGetCaseDocumentsQuery } from "@/store/case-management/caseManagementApiSlice";
import { validateFiles } from "@/features/case-management/utils/documents.utils";
import { handleFetchError } from "@/utils/shared.utils";
import { getRequest } from "@/utils/api-functions";
import { fieldTypeMapping } from "@/features/case-management/utils/create-case.utils";
import { toastApi } from "@/components/toast/ToastProvider";
import { normalizeFieldValue } from "../../utils/view-case.utils";
import { usePermissions } from "@/routes/context/PermissionContext";
import { actionPermissions } from "@/routes/constants/permissionRouteMapping";

interface UseInvestigationLogicProps {
  caseId: string;
  onInteractionChange?: (isDirty: boolean) => void;
}

export const useInvestigation = ({
  caseId,
  onInteractionChange,
}: UseInvestigationLogicProps) => {
  const { hasPermission } = usePermissions();
  const [isUploading, _setIsUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);
  const [fileToPreview, setFileToPreview] = useState<File | null>(null);
  const [formFields, setFormFields] = useState<any[]>([]);
  const [availableForms, setAvailableForms] = useState<
    { id: string; name: string }[]
  >([]);
  const [selectedFormId, setSelectedFormId] = useState<string | null>(null);
  const [isFetchingForms, setIsFetchingForms] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<Record<string, File[]>>(
    {}
  );
  const [isInvestigationDirty, setIsInvestigationDirty] = useState(false);

  const isResettingRef = useRef(false);

  const canWriteInvestigation = hasPermission(
    actionPermissions.MANAGE_INVESTIGATIONS
  );
  const canReadInvestigation = hasPermission(
    actionPermissions.VIEW_INVESTIGATIONS
  );
  const { data: configData } = useGetInvestigationConfigQuery();
  const investigationConfig = configData?.data;

  const { data: investigationResponse, refetch } = useGetInvestigationQuery(
    { caseId: caseId },
    { skip: !caseId }
  );
  const investigationData = investigationResponse?.data;
  const { data } = useGetCaseDocumentsQuery(
    { caseId: caseId },
    { skip: !investigationConfig?.is_group_mapped }
  );
  const documents = Array.isArray(data?.data) ? data.data : [];
  const filteredDocuments = documents.filter(
    (doc: any) =>
      doc.case_group_level?.group?.id === investigationConfig?.group_id
  );
  const fileInputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const [addInvestigation, { isLoading: isAdding }] =
    useAddInvestigationMutation();
  const [updateInvestigation, { isLoading: isUpdating }] =
    useUpdateInvestigationMutation();
  const [addDocument] = useUploadFallbackInvestigationDocumentMutation();

  const isSubmitting = isAdding || isUpdating;
  const isFormLoading = selectedFormId && formFields.length === 0;

  const setInvestigationDirty = () => {
    setIsInvestigationDirty(true);
  };

  const {
    register,
    control,
    formState: { errors, isDirty },
    getValues,
    setValue,
    watch,
    handleSubmit,
    reset,
  } = useForm<any>({
    defaultValues: { fields: {} },
    mode: "onChange",
  });
  const watchedValues = watch();

  useEffect(() => {
    if (isResettingRef.current) return;
    onInteractionChange?.(isDirty);
  }, [isDirty]);

  useEffect(() => {
    if (investigationConfig?.investigation_configuration_form_mapping) {
      const fetchAndFilterForms = async () => {
        setIsFetchingForms(true);
        try {
          const allFormsResponse = await getRequest("/forms/dropdown/list");
          if (
            !allFormsResponse.success ||
            !Array.isArray(allFormsResponse.data?.data)
          ) {
            throw new Error(
              "Failed to fetch form list or data is not an array."
            );
          }
          const allAvailableForms = allFormsResponse.data.data;

          const allowedFormIds = new Set(
            investigationConfig.investigation_configuration_form_mapping.map(
              (mapping: { form_id: string }) => mapping.form_id
            )
          );

          const relevantForms = allAvailableForms.filter(
            (form: { id: string; name: string }) => allowedFormIds.has(form.id)
          );

          setAvailableForms(relevantForms);

          if (investigationResponse?.data?.form?.id) {
            setSelectedFormId(investigationResponse.data.form.id);
          } else if (relevantForms.length > 0) {
            setSelectedFormId(relevantForms[0].id);
          }
        } catch (error) {
          toastApi.error("Failed to fetch available investigation forms.");
          handleFetchError(error);
        } finally {
          setIsFetchingForms(false);
        }
      };
      fetchAndFilterForms();
    }
  }, [investigationConfig, investigationResponse]);

  useEffect(() => {
    if (!selectedFormId) {
      setFormFields([]);
      return;
    }

    const fetchFormFields = async () => {
      try {
        const response = await getRequest(
          `/get-form/${selectedFormId}?caseId=${caseId}`
        );
        const { data } = response.data;
        const fetchedFields = data?.pages?.[0]?.formFields ?? [];

        const updatedFormFields = fetchedFields.map((field: any) => {
          if (!field.field && field.form_field_type !== "SUBFORM") {
            return {
              id: field.id,
              name: field.name,
              type: "section",
              gridCols: 4,
            };
          }
          if (!field.field && field.form_field_type === "SUBFORM") {
            return {
              id: field.id,
              name: field.name,
              type: "subForm",
              gridCols: 4,
              subFormId: field.sub_form_id,
            };
          }
          const submission = investigationData?.form_field_submission?.find(
            (s) => s.form_field_id === field.id
          );

          return {
            ...field,
            gridCols: 4,
            disabled: !canWriteInvestigation,
            type: fieldTypeMapping[field.field.type] || "text",
            options: (field.field.options || []).map((option: any) => ({
              id: option?.id,
              value: option?.id,
              name: option.name,
              label: option?.name,
            })),
            attachments: submission?.form_field_submission_attachments || [],
            field_id: field?.id,
            entity_value: field?.entity_value,
          };
        });

        setFormFields(updatedFormFields);
      } catch (error) {
        handleFetchError(error);
      }
    };
    fetchFormFields();
  }, [selectedFormId, reset, canWriteInvestigation, investigationData]);

  useEffect(() => {
    if (!investigationData || formFields.length === 0) return;

    const values: Record<string, any> = {};

    investigationData.form_field_submission.forEach((s) => {
      values[s.form_field_id] = s.rawValue;
    });

    reset({ fields: values });
  }, [formFields, investigationData, reset]);

  const handleFormSubmit = useCallback(
    async (data: any) => {
      if (!selectedFormId || !caseId) {
        toastApi.error("Please select a form before submitting.");
        return;
      }

      const transformedFormFields = formFields
        .map((field: any) =>
          normalizeFieldValue(field, data.fields?.[field.id], uploadedFiles)
        )
        .filter((field) => field !== null && field !== undefined);

      const isEditMode = Boolean(investigationData?.id);

      try {
        let response;

        const formData = new FormData();
        formData.append("formFields", JSON.stringify(transformedFormFields));
        formData.append("form_id", selectedFormId);

        if (!isEditMode) {
          formData.append("case_id", caseId);
        }

        Object.entries(uploadedFiles).forEach(([_fieldId, files]) => {
          (files as File[]).forEach((file) => {
            formData.append("attachments", file);
          });
        });

        if (!isEditMode) {
          response = await addInvestigation(formData).unwrap();
          toastApi.success(
            response.message || "Investigation created successfully!"
          );
        } else {
          const investigationId = investigationData?.id;
          if (!investigationId) {
            toastApi.error("Cannot update: Investigation ID is missing.");
            return;
          }

          response = await updateInvestigation({
            id: investigationId,
            payload: formData,
            caseId: caseId,
          }).unwrap();

          toastApi.success(
            response.message || "Investigation updated successfully!"
          );
        }

        setUploadedFiles({});
        setSelectedFiles([]);
        Object.values(fileInputRefs.current).forEach((inputEl) => {
          if (inputEl) inputEl.value = "";
        });

        isResettingRef.current = true;

        reset(data);

        setIsInvestigationDirty(false);
        if (onInteractionChange) onInteractionChange(false);

        await refetch();

        setTimeout(() => {
          isResettingRef.current = false;
        }, 1000);
      } catch (error) {
        toastApi.error("Failed to save investigation data.");
        handleFetchError(error);
        isResettingRef.current = false;
      }
    },
    [
      selectedFormId,
      caseId,
      formFields,
      uploadedFiles,
      investigationData,
      addInvestigation,
      updateInvestigation,
      refetch,
      fileInputRefs,
      onInteractionChange, // Dependency added
    ]
  );

  const handleFileInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = Array.from(e.target.files || []);
      const validFiles = validateFiles(files);
      if (validFiles.length > 0) {
        setSelectedFiles((prevFiles) => [...prevFiles, ...validFiles]);
      }
      e.target.value = "";
    },
    []
  );

  const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const files = Array.from(e.dataTransfer.files);
    const validFiles = validateFiles(files);
    if (validFiles.length > 0) {
      setSelectedFiles((prevFiles) => [...prevFiles, ...validFiles]);
    }
  }, []);

  const handlePreviewFile = useCallback((file: File) => {
    setFileToPreview(file);
    setIsPreviewModalOpen(true);
  }, []);

  const handleRemoveFile = useCallback((fileName: string) => {
    setSelectedFiles((prevFiles) =>
      prevFiles.filter((file) => file.name !== fileName)
    );
  }, []);

  const handleUpload = useCallback(
    async (uploadedFileDetails: { files: File[] }) => {
      if (
        !selectedFiles ||
        !uploadedFileDetails.files ||
        uploadedFileDetails.files.length === 0
      ) {
        toastApi.error("Missing document type or files for upload.");
        return;
      }

      try {
        const formData = new FormData();
        formData.append("case_id", caseId);
        if (selectedFormId) {
          formData.append("investigation_mapping_id", selectedFormId);
        }
        uploadedFileDetails.files.forEach((file) => {
          formData.append("files", file);
        });
        await addDocument(formData).unwrap();
        toastApi.success("Documents uploaded successfully!");
      } catch (error) {
        if (error && typeof error === "object" && "data" in error) {
          toastApi.error(
            (error as any)?.data?.message || "Failed to upload documents."
          );
        } else {
          toastApi.error(
            "An unexpected error occurred during document upload."
          );
        }
      }
    },
    [selectedFiles, caseId, selectedFormId, addDocument]
  );

  const closePreviewModal = useCallback(() => {
    setIsPreviewModalOpen(false);
  }, []);

  const onDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const onDragLeave = useCallback(() => {
    setIsDragging(false);
  }, []);

  const handleFormIdChange = useCallback((value: string) => {
    setSelectedFormId(value);
  }, []);

  const submitForm = useCallback(() => {
    handleSubmit(handleFormSubmit, () => {
      const fieldErrorEntries = Object.entries(errors?.fields || {});
      if (fieldErrorEntries.length > 0) {
        const firstErrorFieldId = fieldErrorEntries[0][0];
        const el = document.querySelector(
          `[data-field-id="${firstErrorFieldId}"]`
        );
        if (el) {
          el.scrollIntoView({ behavior: "smooth", block: "center" });
        }
        toastApi.error("Please correct the errors to proceed.");
      }
    })();
  }, [handleSubmit, handleFormSubmit, errors]);

  return {
    isUploading,
    isDragging,
    selectedFiles,
    isPreviewModalOpen,
    fileToPreview,
    formFields,
    availableForms,
    selectedFormId,
    isFetchingForms,
    uploadedFiles,
    isSubmitting,
    isFormLoading,
    investigationConfig,
    investigationData,
    filteredDocuments,
    register,
    control,
    errors,
    getValues,
    watchedValues,
    setValue,
    handleFileInput,
    handleDrop,
    handlePreviewFile,
    handleRemoveFile,
    handleUpload,
    closePreviewModal,
    onDragOver,
    onDragLeave,
    handleFormIdChange,
    submitForm,
    setUploadedFiles,
    setFormFields,
    fileInputRefs,
    canWriteInvestigation,
    canReadInvestigation,
    isInvestigationDirty,
    setInvestigationDirty,
  };
};
