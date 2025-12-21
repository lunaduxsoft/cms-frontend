import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { useForm, UseFormReturn } from "react-hook-form";
import {
  getRequest,
  getRequestWithBlob,
  postFormDataRequest,
} from "@/utils/api-functions";
import {
  processModalFormDetails,
  validateFormFields,
} from "@/features/case-management/utils/create-case.utils";
import {
  FetchedDataStructure,
  AccordionFormItem,
  FMR2Props,
  SubmittedFormData,
  SubmittedFormRow,
} from "@/data/interfaces/case/case-view.interface";
import { RootState } from "@/store/store";
import { useSelector } from "react-redux";
import { FieldMasterType } from "@/data/enums/shared.enums";
import { PaginationState } from "@tanstack/react-table";
import {
  FormField,
  PayloadField,
} from "@/data/interfaces/create-case.interface";
import { handleError } from "@/utils/shared.utils";
import { toastApi } from "@/components/toast/ToastProvider";
import {
  mergeStructureWithData,
  normalizeFieldValue,
  transformFieldsForRenderer,
} from "@/features/case-management/utils/view-case.utils";
import { EMPTY_FORM_SUBMISSION_ERROR } from "@/data/constants/shared.constants";

export const useFMR2 = ({
  formTypeObjects,
  caseId,
  onSingleFormDetected,
  onInteractionChange,
}: FMR2Props) => {
  const user = useSelector((state: RootState) => state.auth.user);
  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors, isDirty },
    getValues,
    setValue,
    trigger,
    watch,
  } = useForm<any>({ mode: "onChange" });

  const submissionContext = useRef<{
    cfm_id: string | null;
    submission_id?: string;
    form_id?: string;
  }>({ cfm_id: null });
  const bulkUploadContext = useRef<{
    cfm_id: string | null;
    form_id: string | null;
  }>({ cfm_id: null, form_id: null });

  const [fetchedRawFormsData, setFetchedRawFormsData] = useState<{
    [key: string]: FetchedDataStructure;
  }>({});
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [submittedFormsData, setSubmittedFormsData] = useState<{
    [key: string]: {
      forms: SubmittedFormData[];
      pagination: any;
    };
  }>({});
  const [submittedFormsLoading, setSubmittedFormsLoading] = useState<{
    [key: string]: boolean;
  }>({});
  const [submittedFormsError, setSubmittedFormsError] = useState<{
    [key: string]: string | null;
  }>({});
  const [tablePagination, setTablePagination] = useState<
    Record<string, PaginationState>
  >({});
  const watchedValues = watch();
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [modalFormLoading, setModalFormLoading] = useState(false);
  const [modalFormError, setModalFormError] = useState<string | null>(null);
  const [fetchedModalFormDetails, setFetchedModalFormDetails] = useState<
    any | null
  >(null);
  const fileInputRefs = useRef<Record<string, HTMLInputElement | null>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [singleFormDetails, setSingleFormDetails] = useState<{
    [key: string]: any;
  }>({});
  const [singleFormLoading, setSingleFormLoading] = useState<{
    [key: string]: boolean;
  }>({});
  const [singleFormError, setSingleFormError] = useState<{
    [key: string]: string | null;
  }>({});
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<Record<string, File[]>>(
    {}
  );

  useEffect(() => {
    if (onInteractionChange) {
      onInteractionChange(isDirty);
    }
  }, [isDirty, onInteractionChange]);

  const fetchAllFormsForTypes = useCallback(async () => {
    if (!formTypeObjects || formTypeObjects.length === 0) {
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    const newFetchedForms: { [key: string]: any } = {};
    const errors: { [key: string]: string | null } = {};
    const fetchPromises = formTypeObjects.map((formType) => {
      const url = `/get-form-mapping/form-type-mapping/${formType.id}/${formType.form_type?.id}`;
      return getRequest(url)
        .then((response: any) => {
          if (response.success) {
            newFetchedForms[formType.id] = response.data.data;
          } else {
            throw new Error(
              response.error ||
                `Failed to load forms for ${formType.form_type.name}.`
            );
          }
        })
        .catch((err) => {
          errors[formType.id] = err.message;
          newFetchedForms[formType.id] = [];
        });
    });
    try {
      await Promise.allSettled(fetchPromises);
      setFetchedRawFormsData(newFetchedForms);
    } finally {
      setIsLoading(false);
    }
  }, [formTypeObjects]);

  const fetchSubmittedForms = useCallback(
    async (caseId: string, cfm_id: string, pagination: PaginationState) => {
      if (!caseId || !cfm_id) return;
      setSubmittedFormsLoading((prev) => ({ ...prev, [cfm_id]: true }));
      setSubmittedFormsError((prev) => ({ ...prev, [cfm_id]: null }));
      try {
        const page = pagination.pageIndex + 1;
        const limit = pagination.pageSize;
        const url = `/case-form-submissions?caseFormMappingId=${cfm_id}&page=${page}&limit=${limit}`;
        const response = await getRequest(url);
        if (response.success) {
          setSubmittedFormsData((prev) => ({
            ...prev,
            [cfm_id]: {
              forms: response.data.data,
              pagination: response.data.pagination,
            },
          }));
        } else {
          setSubmittedFormsError((prev) => ({
            ...prev,
            [cfm_id]: response.error || "Failed to fetch submitted forms",
          }));
        }
      } catch (error: any) {
        setSubmittedFormsError((prev) => ({
          ...prev,
          [cfm_id]: `Error: ${error.message || "Unknown error"}`,
        }));
      } finally {
        setSubmittedFormsLoading((prev) => ({ ...prev, [cfm_id]: false }));
      }
    },
    []
  );

  const fetchSingleFormDetails = useCallback(
    async (cfm_id: string, form_id: string) => {
      setSingleFormLoading((prev) => ({ ...prev, [cfm_id]: true }));
      setSingleFormError((prev) => ({ ...prev, [cfm_id]: null }));
      try {
        const [structureResponse, submissionListResponse] = await Promise.all([
          getRequest(`/get-form/${form_id}`),
          getRequest(`/case-form-submissions?caseFormMappingId=${cfm_id}`),
        ]);
        if (!structureResponse.success)
          throw new Error("Failed to fetch form structure.");
        if (!submissionListResponse.success)
          throw new Error("Failed to fetch form submission list.");
        const formStructure = structureResponse.data.data;
        const formSubmissionId =
          submissionListResponse.data.data[0]?.rows[0]?.form_submission_id;
        let finalFormDetails = formStructure;
        if (formSubmissionId) {
          const dataResponse = await getRequest(
            `/individual-form-submission/${formSubmissionId}`
          );
          if (dataResponse.success) {
            finalFormDetails = mergeStructureWithData(
              formStructure,
              dataResponse.data.data
            );
          }
        }
        setSingleFormDetails((prev) => ({
          ...prev,
          [cfm_id]: finalFormDetails,
        }));
        if (finalFormDetails?.pages) {
          finalFormDetails.pages.forEach((page: any) => {
            page.formFields?.forEach((field: any) => {
              if (field.id && field.submittedValue !== null) {
                const fieldName = `fields.${field.id}`;
                if (
                  field.field?.type.toUpperCase() ===
                  FieldMasterType.CHECKBOX_SINGLE
                ) {
                  setValue(
                    fieldName,
                    field.submittedValue === "yes" ||
                      field.submittedValue === true,
                    { shouldDirty: true }
                  );
                } else {
                  setValue(fieldName, field.submittedValue, {
                    shouldDirty: true,
                  });
                }
              }
            });
          });
        }
      } catch (error: any) {
        setSingleFormError((prev) => ({
          ...prev,
          [cfm_id]: `Error: ${error.message || "Unknown error"}`,
        }));
      } finally {
        setSingleFormLoading((prev) => ({ ...prev, [cfm_id]: false }));
      }
    },
    [setValue]
  );

  useEffect(() => {
    fetchAllFormsForTypes();
  }, [fetchAllFormsForTypes]);

  const allAccordionForms = useMemo(() => {
    const forms: AccordionFormItem[] = [];
    Object.entries(fetchedRawFormsData).forEach(
      ([formTypeMappingId, mappings]) => {
        if (Array.isArray(mappings)) {
          mappings.forEach((mapping: any) => {
            const { form } = mapping;
            if (form) {
              forms.push({
                accordionKey: `${formTypeMappingId}_${mapping.id}`,
                cfm_id: mapping.id,
                formId: form.id,
                formName: form.name,
                formMappingId: mapping.id,
                sequenceOrder: mapping.sequence_order,
                formDetails: form,
                formTypeId:
                  formTypeObjects.find((obj) => obj.id === formTypeMappingId)
                    ?.form_type.name || "",
              });
            }
          });
        }
      }
    );
    forms.sort((a, b) => a.sequenceOrder - b.sequenceOrder);
    return forms;
  }, [fetchedRawFormsData, formTypeObjects]);

  useEffect(() => {
    if (allAccordionForms.length > 0) {
      allAccordionForms.forEach((formItem) => {
        if (formItem.formDetails.form_entry_type === "SINGLE") {
          if (
            !singleFormDetails[formItem.cfm_id] &&
            !singleFormLoading[formItem.cfm_id]
          ) {
            fetchSingleFormDetails(formItem.cfm_id, formItem.formId);
          }
        }
      });
    }
  }, [
    allAccordionForms,
    fetchSingleFormDetails,
    singleFormDetails,
    singleFormLoading,
  ]);

  const handleOpenModal = useCallback(
    async (
      cfm_id: string,
      formIdToFetch: string,
      rowData?: SubmittedFormRow
    ) => {
      submissionContext.current = {
        cfm_id: cfm_id,
        submission_id: rowData?.form_submission_id,
        form_id: formIdToFetch,
      };

      reset();
      setIsFormModalOpen(true);
      setModalFormLoading(true);
      setModalFormError(null);
      setFetchedModalFormDetails(null);
      try {
        const structurePromise = getRequest(`/get-form/${formIdToFetch}`);
        let dataPromise;
        if (rowData && rowData.form_submission_id) {
          dataPromise = getRequest(
            `/individual-form-submission/${rowData.form_submission_id}`
          );
        } else {
          dataPromise = Promise.resolve({
            success: true,
            data: { data: null },
          });
        }
        const [structureResponse, dataResponse] = await Promise.all([
          structurePromise,
          dataPromise,
        ]);
        if (structureResponse.success) {
          setFetchedModalFormDetails(structureResponse.data.data);
        } else {
          throw new Error(
            structureResponse.data.message || "Failed to fetch form details."
          );
        }
        if (dataResponse.success && dataResponse.data.data) {
          const mergedData = mergeStructureWithData(
            structureResponse.data.data,
            dataResponse.data.data
          );
          setFetchedModalFormDetails(mergedData);
        }
      } catch (err: any) {
        setModalFormError(
          `Error preparing form: ${err.message || "Unknown error"}`
        );
      } finally {
        setModalFormLoading(false);
      }
    },
    [reset]
  );

  const handleAddNewClick = useCallback(
    (e: React.MouseEvent | null, cfm_id: string, formIdToFetch: string) => {
      if (e) e.stopPropagation();
      handleOpenModal(cfm_id, formIdToFetch);
    },
    [handleOpenModal]
  );

  const processedForms = useMemo(
    () => processModalFormDetails(fetchedModalFormDetails),
    [fetchedModalFormDetails]
  );

  const permissionProcessedForms = useMemo(() => {
    if (!user?.groups || !processedForms) return [];
    const userGroupNames = new Set(user.groups.map((g: any) => g.name));
    return processedForms.map((page: any) => ({
      ...page,
      formFields: transformFieldsForRenderer(
        (page.formFields || []).map((field: any) => {
          const hasEditPermission = field.permissions?.some(
            (p: any) =>
              userGroupNames.has(p.group.name) && p.permission === "EDIT"
          );
          const processedField = { ...field };
          let processedValidationRules: Record<string, any> = {};
          if (typeof field.validation_rules === "string") {
            try {
              processedValidationRules = JSON.parse(field.validation_rules);
            } catch {
              processedValidationRules = {};
            }
          } else if (field.validation_rules) {
            processedValidationRules = { ...field.validation_rules };
          }
          if (!hasEditPermission) {
            processedValidationRules.disable = true;
          }
          processedField.validation_rules = processedValidationRules;
          return processedField;
        }),
        fetchedModalFormDetails?.form_entry_type || "MULTIPLE"
      ),
    }));
  }, [processedForms, user, fetchedModalFormDetails]);

  const getPermissionProcessedSingleForm = useCallback(
    (cfm_id: string) => {
      const formDetails = singleFormDetails[cfm_id];
      if (!user?.groups || !formDetails?.pages) return [];
      const userGroupNames = new Set(user.groups.map((g: any) => g.name));
      return formDetails.pages.map((page: any) => ({
        ...page,
        formFields: transformFieldsForRenderer(
          (page.formFields || []).map((field: any) => {
            const hasEditPermission = field.permissions?.some(
              (p: any) =>
                userGroupNames.has(p.group.name) && p.permission === "EDIT"
            );
            const processedField = {
              ...field,
              attachments: field.attachments || [],
            };
            let processedValidationRules: Record<string, any> = {};
            if (typeof field.validation_rules === "string") {
              try {
                processedValidationRules = JSON.parse(field.validation_rules);
              } catch (e) {
                processedValidationRules = {};
              }
            } else if (field.validation_rules) {
              processedValidationRules = { ...field.validation_rules };
            }
            if (!hasEditPermission) {
              processedValidationRules.disable = true;
            }
            processedField.validation_rules = processedValidationRules;
            return processedField;
          }),
          formDetails.form_entry_type
        ),
      }));
    },
    [singleFormDetails, user]
  );

  const handleAttachmentDeleted = (fieldId: string, attachmentId: string) => {
    setFetchedModalFormDetails((currentDetails: any) => {
      if (!currentDetails) return null;
      const newDetails = JSON.parse(JSON.stringify(currentDetails));
      newDetails.pages?.forEach((page: any) => {
        page.formFields?.forEach((field: any) => {
          if (field.id === fieldId) {
            field.attachments = (field.attachments || []).filter(
              (att: any) => att.id !== attachmentId
            );
          }
        });
      });

      return newDetails;
    });
  };

  const handleSingleFormAttachmentDeleted = (
    fieldId: string,
    attachmentId: string,
    cfm_id: string
  ) => {
    setSingleFormDetails((currentForms: any) => {
      const currentDetails = currentForms[cfm_id];
      if (!currentDetails) return currentForms;

      const newDetails = JSON.parse(JSON.stringify(currentDetails));
      newDetails.pages?.forEach((page: any) => {
        page.formFields?.forEach((field: any) => {
          if (field.id === fieldId) {
            field.attachments = (field.attachments || []).filter(
              (att: any) => att.id !== attachmentId
            );
          }
        });
      });
      return { ...currentForms, [cfm_id]: newDetails };
    });
  };

  const onSubmit = useCallback(
    async (data: any) => {
      setIsSubmitting(true);
      const { cfm_id, submission_id, form_id } = submissionContext.current;

      if (!cfm_id || !caseId) {
        toastApi.warning("Form context or case ID missing.");
        setIsSubmitting(false);
        return;
      }

      const isModalSubmission = isFormModalOpen;
      const formFieldsSource = isModalSubmission
        ? permissionProcessedForms
        : getPermissionProcessedSingleForm(cfm_id);

      const editableFields = formFieldsSource.flatMap((page: any) =>
        (page.formFields || []).filter(
          (field: any) => !field.validation_rules?.disable
        )
      );

      const validationErrors = validateFormFields(editableFields, getValues);
      if (Object.keys(validationErrors).length > 0) {
        let errorMessage = "Please fix the following errors:\n";
        Object.entries(validationErrors).forEach(([_, message]) => {
          errorMessage += `- ${message}\n`;
        });
        toastApi.warning(errorMessage);
        setIsSubmitting(false);
        return;
      }

      const payloadFormFields = editableFields
        .map((field: FormField) =>
          normalizeFieldValue(field, data.fields?.[field.id], uploadedFiles)
        )
        .filter(Boolean) as PayloadField[];

      const hasFilledField = payloadFormFields.some(
        (field) =>
          (field.rawValue !== null &&
            field.rawValue !== undefined &&
            field.rawValue !== "") ||
          (Array.isArray(field.filenames) && field.filenames.length > 0)
      );

      if (!hasFilledField) {
        toastApi.warning(EMPTY_FORM_SUBMISSION_ERROR);
        setIsSubmitting(false);
        return;
      }
      const isUpdate = Boolean(submission_id);

      try {
        const formData = new FormData();
        formData.append("formFields", JSON.stringify(payloadFormFields));
        if (isUpdate) {
          if (form_id) formData.append("form_id", form_id);
        } else {
          formData.append("case_id", caseId);
          formData.append("case_form_mapping_id", cfm_id);
        }
        Object.values(uploadedFiles).forEach((files) => {
          files.forEach((file) => formData.append("attachments", file));
        });

        const response = isUpdate
          ? await postFormDataRequest(
              `/update-form-submission/${submission_id}`,
              formData,
              undefined,
              "PUT"
            )
          : await postFormDataRequest("/submit-case-form", formData);

        if (response.success) {
          toastApi.success("Form saved successfully!");

          if (submission_id) {
            const freshData = await getRequest(
              `/individual-form-submission/${submission_id}`
            );
            if (freshData.success) {
              const mergedData = mergeStructureWithData(
                fetchedModalFormDetails || singleFormDetails[cfm_id],
                freshData.data.data
              );
              if (isModalSubmission) {
                setFetchedModalFormDetails(mergedData);
              } else {
                setSingleFormDetails((prev) => ({
                  ...prev,
                  [cfm_id]: mergedData,
                }));
              }
            }
          }

          setUploadedFiles({});
          Object.values(fileInputRefs.current).forEach((inputEl) => {
            if (inputEl) inputEl.value = "";
          });
          if (isModalSubmission && !isUpdate) {
            setIsFormModalOpen(false);
          }
          reset(data);
          if (cfm_id && caseId) {
            const currentPagination = tablePagination[cfm_id] || {
              pageIndex: 0,
              pageSize: 10,
            };
            if (isModalSubmission) {
              fetchSubmittedForms(caseId, cfm_id, currentPagination);
            } else {
              fetchSingleFormDetails(cfm_id, form_id!);
            }
          }
        } else {
          handleError(response.error);
        }
      } catch (err: any) {
        toastApi.error(`Error saving form: ${err.message || "Unknown error"}`);
      } finally {
        setIsSubmitting(false);
      }
    },
    [
      caseId,
      getValues,
      permissionProcessedForms,
      getPermissionProcessedSingleForm,
      reset,
      fetchSubmittedForms,
      fetchSingleFormDetails,
      uploadedFiles,
      tablePagination,
      fetchedModalFormDetails,
      singleFormDetails,
      isFormModalOpen,
    ]
  );

  const currentFormNameForModal = useMemo(() => {
    if (!isFormModalOpen) return "Form";
    return (
      allAccordionForms.find(
        (item) => item.cfm_id === submissionContext.current.cfm_id
      )?.formName || "Form"
    );
  }, [allAccordionForms, isFormModalOpen, submissionContext]);

  useEffect(() => {
    if (!isLoading && allAccordionForms.length === 1) {
      onSingleFormDetected({
        formEntryType: allAccordionForms[0].formDetails.form_entry_type,
      });
    } else {
      onSingleFormDetected(null);
    }
  }, [allAccordionForms, isLoading, onSingleFormDetected]);

  const handlePrimaryAction = useCallback(() => {
    if (allAccordionForms.length !== 1) return;
    const [formItem] = allAccordionForms;
    if (formItem.formDetails.form_entry_type === "SINGLE") {
      const singleFormData = singleFormDetails[formItem.cfm_id];
      submissionContext.current = {
        cfm_id: formItem.cfm_id,
        submission_id: singleFormData?.form_submission_id,
        form_id: formItem.formId,
      };
      handleSubmit(onSubmit)();
    } else {
      handleAddNewClick(null, formItem.cfm_id, formItem.formId);
    }
  }, [
    allAccordionForms,
    singleFormDetails,
    handleSubmit,
    onSubmit,
    handleAddNewClick,
  ]);

  const handleBulkUploadAction = useCallback(() => {
    if (allAccordionForms.length !== 1) return;
    const [formItem] = allAccordionForms;
    if (formItem.formDetails.form_entry_type === "MULTIPLE") {
      bulkUploadContext.current = {
        cfm_id: formItem.cfm_id,
        form_id: formItem.formId,
      };
      setIsUploadModalOpen(true);
    }
  }, [allAccordionForms]);

  const handleOpenUploadModal = (
    e: React.MouseEvent,
    cfm_id: string,
    form_id: string
  ) => {
    e.stopPropagation();
    bulkUploadContext.current = { cfm_id, form_id };
    setIsUploadModalOpen(true);
  };

  const handleBulkUpload = async (files: File[]) => {
    const { cfm_id, form_id } = bulkUploadContext.current;
    if (!cfm_id || !form_id || !caseId) {
      toastApi.error("Missing context for bulk upload.");
      return;
    }
    const formData = new FormData();
    formData.append("case_id", caseId);
    formData.append("case_form_mapping_id", cfm_id);
    files.forEach((file) => formData.append("file", file));
    try {
      const response = await postFormDataRequest("/form/bulk-upload", formData);
      if (response.success) {
        toastApi.success(
          response.data?.message || "Files uploaded successfully!"
        );
        const currentPagination = tablePagination[cfm_id] || {
          pageIndex: 0,
          pageSize: 10,
        };
        fetchSubmittedForms(caseId, cfm_id, currentPagination);
        setIsUploadModalOpen(false);
      } else {
        throw new Error(response.data?.message || "Upload failed.");
      }
    } catch (error: any) {
      toastApi.error(`Upload failed: ${error.message}`);
      throw error;
    }
  };

  const handleDownloadTemplate = async () => {
    const { form_id } = bulkUploadContext.current;
    if (!form_id) {
      toastApi.error("Form ID is missing, cannot download template.");
      return;
    }
    try {
      const result = await getRequestWithBlob(
        `/form/bulk-upload-template/${form_id}`,
        { responseType: "blob" }
      );
      if (!result.success || !(result.data instanceof Blob)) {
        throw new Error(
          result.error || "Invalid file format received from server."
        );
      }
      const url = window.URL.createObjectURL(result.data);
      const a = document.createElement("a");
      a.href = url;
      const formName =
        allAccordionForms.find((item) => item.formId === form_id)?.formName ||
        "template";
      a.download = `${formName.replace(/\s+/g, "_")}_template.xlsx`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
      toastApi.success("Template download started.");
    } catch (error: any) {
      toastApi.error(`Download failed: ${error.message}`);
    }
  };

  return {
    formMethods: {
      register,
      handleSubmit,
      control,
      errors,
      getValues,
      setValue,
      trigger,
      watchedValues,
    } as unknown as UseFormReturn<any>,
    state: {
      isLoading,
      isSubmitting,
      isFormModalOpen,
      isUploadModalOpen,
      modalFormLoading,
      modalFormError,
      allAccordionForms,
      singleFormDetails,
      singleFormLoading,
      singleFormError,
      submittedFormsData,
      submittedFormsLoading,
      submittedFormsError,
      tablePagination,
      permissionProcessedForms,
      fetchedModalFormDetails,
      currentFormNameForModal,
      uploadedFiles,
    },
    handlers: {
      onSubmit,
      handleOpenModal,
      handleAddNewClick,
      handleEditRowClick: (
        row: SubmittedFormRow,
        formIdToFetch: string,
        cfm_id: string
      ) => handleOpenModal(cfm_id, formIdToFetch, row),
      setIsFormModalOpen,
      setIsUploadModalOpen,
      handleBulkUpload,
      handleDownloadTemplate,
      handleOpenUploadModal,
      fetchSubmittedForms,
      fetchSingleFormDetails,
      setTablePagination,
      getPermissionProcessedSingleForm,
      handleSingleFormAttachmentDeleted,
      handleAttachmentDeleted,
      setUploadedFiles,
      handlePrimaryAction,
      handleBulkUploadAction,
    },
    refs: {
      submissionContext,
      bulkUploadContext,
      fileInputRefs,
    },
  };
};
