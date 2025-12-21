import React, {
  useEffect,
  useState,
  useCallback,
  useMemo,
  useRef,
  forwardRef,
  useImperativeHandle,
} from "react";
import { useForm } from "react-hook-form";
import {
  getRequest,
  getRequestWithBlob,
  postFormDataRequest,
} from "@/utils/api-functions";
import {
  normalizeFields,
  processModalFormDetails,
  validateFormFields,
} from "@/features/case-management/utils/create-case.utils";
import SubmittedFormsTable from "./SubmittedFormsTable";
import FormModal from "./FormModal";
import { Skeleton } from "@/components/ui/skeleton";
import {
  FetchedDataStructure,
  AccordionFormItem,
  FMR2Props,
  SubmittedFormData,
  SubmittedFormRow,
  FMR2Ref,
} from "@/data/interfaces/case/case-view.interface";
import { RootState } from "@/store/store";
import { useSelector } from "react-redux";
import { FormRendererDF } from "@/components/forms/FormRendererDF";
import { Plus, RefreshCw } from "lucide-react";
import { FieldMasterType } from "@/data/enums/shared.enums";
import DocumentUploadModal from "@/components/ui/custom/document-upload-modal";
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
import { Accordion, AccordionItem } from "@/test/custom-accordion";
import { Button } from "@/components/ui/button";
import { iconMap } from "@/utils/icon-map";
import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
  TooltipProvider,
} from "@/components/ui/tooltip";
import { CASE_MANAGEMENT_CONFIG } from "@/features/case-management/constants/case-management.constants";
import { EMPTY_FORM_SUBMISSION_ERROR } from "@/data/constants/shared.constants";
import BulkUploadLogs from "@/features/bulk-upload-logs/BulkUploadLogs";
import SubmitButton from "@/components/ui/custom/submit-button";
import FormSkeleton from "@/components/ui/skeleton/FormSkeleton";

const FMR2 = forwardRef<FMR2Ref, FMR2Props>(
  (
    {
      formTypeObjects,
      caseId,
      onSingleFormDetected,
      canWrite,
      onInteractionChange,
    },
    ref
  ) => {
    const user = useSelector((state: RootState) => state.auth.user);

    const submissionContext = useRef<{
      cfm_id: string | null;
      submission_id?: string;
      form_id?: string;
    }>({
      cfm_id: null,
    });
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
    const UploadIcon = iconMap["Upload"];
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
      setError,
      clearErrors,
    } = useForm<any>({ mode: "onChange" });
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
        if (!caseId || !cfm_id) {
          return;
        }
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
          const [structureResponse, submissionListResponse] = await Promise.all(
            [
              getRequest(`/get-form/${form_id}`),
              getRequest(`/case-form-submissions?caseFormMappingId=${cfm_id}`),
            ]
          );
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
                      { shouldDirty: false }
                    );
                  } else {
                    setValue(fieldName, field.submittedValue, {
                      shouldDirty: false,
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
    }, [allAccordionForms, fetchSingleFormDetails]);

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
        reset({}, { keepDirty: false });
        setFetchedModalFormDetails(null);
        setUploadedFiles({});
        Object.values(fileInputRefs.current).forEach(
          (el) => el && (el.value = "")
        );
        setIsFormModalOpen(true);
        setModalFormLoading(true);
        setModalFormError(null);
        try {
          const structurePromise = getRequest(
            `/get-form/${formIdToFetch}?caseId=${caseId}`
          );
          let dataPromise;
          if (rowData && rowData.form_submission_id) {
            dataPromise = getRequest(
              `/individual-form-submission/${rowData.form_submission_id}?caseid=${caseId}`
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

    const handleEditRowClick = (
      row: SubmittedFormRow,
      formIdToFetch: string,
      cfm_id: string
    ) => {
      if (!canWrite) return;
      handleOpenModal(cfm_id, formIdToFetch, row);
    };

    const processedForms = useMemo(
      () => processModalFormDetails(fetchedModalFormDetails),
      [fetchedModalFormDetails]
    );

    const permissionProcessedForms = useMemo(() => {
      if (!user?.groups || !processedForms) {
        return [];
      }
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
    }, [processedForms, user]);

    const getPermissionProcessedSingleForm = (cfm_id: string) => {
      const formDetails = singleFormDetails[cfm_id];
      if (!user?.groups || !formDetails?.pages) {
        return [];
      }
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
              field_id: field?.id,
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
    };
    const [uploadedFiles, setUploadedFiles] = useState<Record<string, File[]>>(
      {}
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
          .map((field: FormField) => {
            const normalized = normalizeFieldValue(
              field,
              data.fields?.[field.id],
              uploadedFiles
            );

            return normalized;
          })
          .filter(Boolean) as PayloadField[];

        const hasFilledField = payloadFormFields.some((field) => {
          if (
            field.rawValue !== null &&
            field.rawValue !== undefined &&
            field.rawValue !== ""
          ) {
            return true;
          }
          if (Array.isArray(field.filenames) && field.filenames.length > 0) {
            return true;
          }
          return false;
        });

        if (!hasFilledField) {
          toastApi.warning(EMPTY_FORM_SUBMISSION_ERROR);
          setIsSubmitting(false);
          return;
        }
        const isUpdate = Boolean(submission_id);

        try {
          let response;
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

          if (isUpdate) {
            response = await postFormDataRequest(
              `/update-form-submission/${submission_id}`,
              formData,
              undefined,
              "PUT"
            );
          } else {
            response = await postFormDataRequest("/submit-case-form", formData);
          }

          if (response.success) {
            toastApi.success("Form saved successfully!");

            if (isUpdate) {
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
              reset(data, { keepDirty: false, keepValues: true });
            }

            setUploadedFiles({});
            Object.values(fileInputRefs.current).forEach((inputEl) => {
              if (inputEl) inputEl.value = "";
            });
            if (isModalSubmission && !isUpdate) {
              setIsFormModalOpen(false);
            }
            if (onInteractionChange) onInteractionChange(false);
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
          toastApi.error(
            `Error saving form: ${err.message || "Unknown error"}`
          );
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
    }, [allAccordionForms, isFormModalOpen]);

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

    const handleRefresh = useCallback(() => {
      if (allAccordionForms.length === 0) {
        toastApi.info("No forms to refresh.");
        return;
      }
      allAccordionForms.forEach((formItem) => {
        if (formItem.formDetails.form_entry_type === "MULTIPLE") {
          const pagination = tablePagination[formItem.cfm_id] || {
            pageIndex: 0,
            pageSize: 10,
          };
          fetchSubmittedForms(caseId || "", formItem.cfm_id, pagination);
        } else {
          fetchSingleFormDetails(formItem.cfm_id, formItem.formId);
        }
      });
    }, [
      allAccordionForms,
      caseId,
      fetchSubmittedForms,
      fetchSingleFormDetails,
      tablePagination,
    ]);

    useImperativeHandle(ref, () => ({
      handlePrimaryAction,
      handleBulkUploadAction,
      handleRefresh,
    }));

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
      files.forEach((file) => {
        formData.append("file", file);
      });

      try {
        const response = await postFormDataRequest(
          "/form/bulk-upload",
          formData
        );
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

        const formName =
          allAccordionForms.find((item) => item.formId === form_id)?.formName ||
          "template";

        let fileName = `${formName.replace(/\s+/g, "_")}_template.xlsx`;

        const disposition = result.contentDisposition;
        if (disposition && disposition.includes("filename=")) {
          const match = disposition.match(
            /filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/
          );
          if (match && match[1]) {
            fileName = match[1].replace(/['"]/g, "");
          }
        }

        const url = window.URL.createObjectURL(result.data);
        const a = document.createElement("a");
        a.href = url;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        a.remove();
        window.URL.revokeObjectURL(url);

        toastApi.success("Template download started.");
      } catch (error: any) {
        handleError(error);
      }
    };

    return (
      <div className="space-y-1 no-scrollbar p-4 h-full">
        {isLoading ? (
          <div className="space-y-4 p-4">
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        ) : allAccordionForms.length === 0 ? (
          <div className="text-center text-gray-500 py-10">
            No forms available for this tab.
          </div>
        ) : allAccordionForms.length > 1 ? (
          <Accordion initialExpanded={[allAccordionForms[0].accordionKey]}>
            {allAccordionForms.map((formItem) => {
              const isSingleEntry =
                formItem.formDetails.form_entry_type === "SINGLE";

              const singleFormData = singleFormDetails[formItem.cfm_id];
              return (
                <AccordionItem
                  key={formItem.accordionKey}
                  itemKey={formItem.accordionKey}
                  label={formItem.formName}
                  extraActions={
                    isSingleEntry ? (
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <div className="inline-block">
                              <SubmitButton
                                onClick={() => {
                                  submissionContext.current = {
                                    cfm_id: formItem.cfm_id,
                                    submission_id:
                                      singleFormData?.form_submission_id,
                                    form_id: formItem.formId,
                                  };
                                  handleSubmit(onSubmit)();
                                }}
                                disabled={!canWrite}
                              >
                                Save
                              </SubmitButton>
                            </div>
                          </TooltipTrigger>
                          {!canWrite && (
                            <TooltipContent>
                              <p>
                                {
                                  CASE_MANAGEMENT_CONFIG.PERMISSIONS
                                    .NO_PERMISSION
                                }
                              </p>
                            </TooltipContent>
                          )}
                        </Tooltip>
                      </TooltipProvider>
                    ) : (
                      <div className="flex gap-2">
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <div className="inline-block">
                                <Button
                                  variant="outline"
                                  className="font-light"
                                  onClick={(e) =>
                                    handleOpenUploadModal(
                                      e,
                                      formItem.cfm_id,
                                      formItem.formId
                                    )
                                  }
                                  disabled={!canWrite}
                                >
                                  <UploadIcon />
                                </Button>
                              </div>
                            </TooltipTrigger>

                            <TooltipContent>
                              <p>
                                {canWrite
                                  ? "Bulk Upload"
                                  : CASE_MANAGEMENT_CONFIG.PERMISSIONS
                                      .NO_PERMISSION}
                              </p>
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                        <BulkUploadLogs
                          entityType="FORM_SUBMISSION"
                          formId={formItem.formId}
                        />

                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <div className="inline-block">
                                <Button
                                  variant="outline"
                                  className="font-light"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    const pagination = tablePagination[
                                      formItem.cfm_id
                                    ] || {
                                      pageIndex: 0,
                                      pageSize: 10,
                                    };
                                    if (caseId) {
                                      fetchSubmittedForms(
                                        caseId,
                                        formItem.cfm_id,
                                        pagination
                                      );
                                    }
                                  }}
                                >
                                  <RefreshCw className="h-4 w-4" />
                                </Button>
                              </div>
                            </TooltipTrigger>

                            <TooltipContent>
                              <p>Refresh</p>
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <div className="inline-block">
                                <Button
                                  onClick={(e) =>
                                    handleAddNewClick(
                                      e,
                                      formItem.cfm_id,
                                      formItem.formId
                                    )
                                  }
                                  disabled={!canWrite}
                                >
                                  <Plus className="h-4 w-4" /> Add New
                                </Button>
                              </div>
                            </TooltipTrigger>
                            {!canWrite && (
                              <TooltipContent>
                                <p>
                                  {
                                    CASE_MANAGEMENT_CONFIG.PERMISSIONS
                                      .NO_PERMISSION
                                  }
                                </p>
                              </TooltipContent>
                            )}
                          </Tooltip>
                        </TooltipProvider>
                      </div>
                    )
                  }
                >
                  {isSingleEntry ? (
                    <div>
                      {singleFormLoading[formItem.cfm_id] && (
                        <div className="flex items-center justify-center p-4">
                          <FormSkeleton fields={10} columns={2} />
                        </div>
                      )}
                      {singleFormError[formItem.cfm_id] && (
                        <p className="text-red-500">
                          {singleFormError[formItem.cfm_id]}
                        </p>
                      )}
                      {singleFormData && (
                        <form
                          onSubmit={handleSubmit(onSubmit)}
                          className="space-y-6 mb-4"
                        >
                          {getPermissionProcessedSingleForm(
                            formItem.cfm_id
                          ).map((page: any) => (
                            <div key={page.id} className="pt-4">
                              <FormRendererDF
                                fields={normalizeFields(page.formFields || [])}
                                register={register}
                                control={control}
                                errors={errors}
                                getValues={getValues}
                                watchedValues={watchedValues}
                                setValue={setValue}
                                uploadedFiles={uploadedFiles}
                                setUploadedFiles={setUploadedFiles}
                                onAttachmentDeleted={(fieldId, attachmentId) =>
                                  handleSingleFormAttachmentDeleted(
                                    fieldId,
                                    attachmentId,
                                    formItem.cfm_id
                                  )
                                }
                                fileInputRefs={fileInputRefs}
                                caseId={caseId}
                                setError={setError}
                                clearErrors={clearErrors}
                              />
                            </div>
                          ))}
                        </form>
                      )}
                    </div>
                  ) : (
                    <SubmittedFormsTable
                      cfm_id={formItem.cfm_id}
                      caseId={caseId}
                      fetchSubmittedForms={fetchSubmittedForms}
                      submittedFormsData={submittedFormsData}
                      submittedFormsLoading={submittedFormsLoading}
                      submittedFormsError={submittedFormsError}
                      onRowClick={(row: any) =>
                        handleEditRowClick(
                          row,
                          formItem.formId,
                          formItem.cfm_id
                        )
                      }
                      formTypeId={formItem.formTypeId}
                      tablePagination={tablePagination}
                      setTablePagination={setTablePagination}
                    />
                  )}
                </AccordionItem>
              );
            })}
          </Accordion>
        ) : (
          // ✅ Single form case (no Accordion needed)
          (() => {
            const [formItem] = allAccordionForms;
            const isSingleEntry =
              formItem.formDetails.form_entry_type === "SINGLE";
            const singleFormData = singleFormDetails[formItem.cfm_id];

            if (isSingleEntry) {
              return (
                <div>
                  {singleFormLoading[formItem.cfm_id] && (
                    <FormSkeleton
                      fields={20}
                      columns={2}
                      mainClassname="lg:max-w-full"
                    />
                  )}
                  {singleFormError[formItem.cfm_id] && (
                    <p className="text-red-500">
                      {singleFormError[formItem.cfm_id]}
                    </p>
                  )}
                  {singleFormData && (
                    <form
                      onSubmit={handleSubmit(onSubmit)}
                      className="space-y-6"
                    >
                      {getPermissionProcessedSingleForm(formItem.cfm_id).map(
                        (page: any) => (
                          <div key={page.id}>
                            <FormRendererDF
                              fields={normalizeFields(page.formFields || [])}
                              register={register}
                              control={control}
                              errors={errors}
                              getValues={getValues}
                              watchedValues={watchedValues}
                              setValue={setValue}
                              uploadedFiles={uploadedFiles}
                              setUploadedFiles={setUploadedFiles}
                              onDocumentDeleted={() =>
                                fetchSingleFormDetails(
                                  formItem.cfm_id,
                                  formItem.formId
                                )
                              }
                              fileInputRefs={fileInputRefs}
                              caseId={caseId}
                              setError={setError}
                              clearErrors={clearErrors}
                            />
                          </div>
                        )
                      )}
                    </form>
                  )}
                </div>
              );
            }
            return (
              <div className="flex flex-col h-full">
                <SubmittedFormsTable
                  cfm_id={formItem.cfm_id}
                  caseId={caseId}
                  fetchSubmittedForms={fetchSubmittedForms}
                  submittedFormsData={submittedFormsData}
                  submittedFormsLoading={submittedFormsLoading}
                  submittedFormsError={submittedFormsError}
                  onRowClick={(row: any) =>
                    handleEditRowClick(row, formItem.formId, formItem.cfm_id)
                  }
                  formTypeId={formItem.formTypeId}
                  tablePagination={tablePagination}
                  setTablePagination={setTablePagination}
                />
              </div>
            );
          })()
        )}
        <FormModal
          isOpen={isFormModalOpen}
          onClose={() => setIsFormModalOpen(false)}
          formName={currentFormNameForModal}
          processedForms={permissionProcessedForms}
          modalFormLoading={modalFormLoading}
          modalFormError={modalFormError}
          isSubmitting={isSubmitting}
          onSubmit={handleSubmit(onSubmit)}
          register={register}
          control={control}
          errors={errors}
          getValues={getValues}
          setValue={setValue}
          initialData={fetchedModalFormDetails}
          trigger={trigger}
          watchedValues={watchedValues}
          uploadedFiles={uploadedFiles}
          setUploadedFiles={setUploadedFiles}
          onDocumentDeleted={() => {
            const { cfm_id, form_id } = submissionContext.current;
            if (cfm_id && form_id) {
              fetchSingleFormDetails(cfm_id, form_id);
            }
          }}
          onAttachmentDeleted={handleAttachmentDeleted}
          fileInputRefs={fileInputRefs}
          caseId={caseId}
          setError={setError}
          clearErrors={clearErrors}
        />
        <DocumentUploadModal
          isOpen={isUploadModalOpen}
          onClose={() => setIsUploadModalOpen(false)}
          onUpload={handleBulkUpload}
          title="Bulk Upload Form Entries"
          description={`Attach files for: ${
            allAccordionForms.find(
              (item) => item.cfm_id === bulkUploadContext.current.cfm_id
            )?.formName || ""
          }`}
          acceptedFileTypes=".csv,.xls,.xlsx"
          onDownloadTemplate={handleDownloadTemplate}
        />
      </div>
    );
  }
);

export default FMR2;
