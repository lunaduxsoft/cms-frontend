import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { PaginationState } from "@tanstack/react-table";
import { useForm } from "react-hook-form";
import {
  useAddNoticeModuleMutation,
  useGetNoticeConfigQuery,
  useGetNoticeQuery,
  useUpdateNoticeModuleMutation,
} from "@/store/workspace_settings/modules/noticesModuleApiSlice";
import { getRequest } from "@/utils/api-functions";
import { fieldTypeMapping } from "@/features/case-management/utils/create-case.utils";
import { handleError, handleFetchError } from "@/utils/shared.utils";
import { usePermissions } from "@/routes/context/PermissionContext";
import { actionPermissions } from "@/routes/constants/permissionRouteMapping";
import { toastApi } from "@/components/toast/ToastProvider";
import { buildNoticeColumns } from "@/components/table/columns/modules/noticesColumns";
import { normalizeFieldValue } from "@/features/case-management/utils/view-case.utils";

export const useNotices = () => {
  const { hasPermission } = usePermissions();
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });
  const [searchInput, setSearchInput] = useState("");
  const [formModalOpen, setFormModalOpen] = useState<boolean>(false);
  const [editingNoticeId, setEditingNoticeId] = useState<string | null>(null);

  const [formFields, setFormFields] = useState<any[]>([]);
  const [caseOptions, setCaseOptions] = useState<
    { label: string; value: string }[]
  >([]);
  const fileInputRefs = useRef<Record<string, HTMLInputElement | null>>({});
  const [uploadedFiles, setUploadedFiles] = useState<Record<string, File[]>>(
    {}
  );
  const { data: configData } = useGetNoticeConfigQuery();
  const noticesConfig = configData?.data;
  const canWrite = hasPermission(actionPermissions.MANAGE_NOTICES);

  const {
    data: noticesResponse,
    isLoading,
    refetch: refetchNotices,
  } = useGetNoticeQuery(
    {
      formId: noticesConfig?.form_id || "",
      page: pagination.pageIndex + 1,
      limit: pagination.pageSize,
    },
    { skip: !noticesConfig?.form_id }
  );

  const formMethods = useForm<any>({
    defaultValues: { fields: {} },
    mode: "onChange",
  });
  const { reset } = formMethods;

  const columns = useMemo(() => {
    const columnHeaders = noticesResponse?.data?.[0]?.columns || [];
    const rows = noticesResponse?.data?.[0]?.rows || [];

    return buildNoticeColumns(columnHeaders, rows, {
      excludeHeaders: ["notice_mapping_id"],
      truncateLength: 20,
      maxCellWidth: "max-w-[220px]",
    });
  }, [noticesResponse]);

  const tableData = useMemo(
    () => noticesResponse?.data?.[0]?.rows || [],
    [noticesResponse]
  );
  const paginationInfo = noticesResponse?.pagination;
  const pageCount = paginationInfo?.totalPages ?? 0;
  const totalRecords = paginationInfo?.totalRecords ?? 0;

  const fetchAndSetFormSubmission = useCallback(
    async (submissionId: string) => {
      const res = await getRequest(
        `/individual-form-submission/${submissionId}`
      );
      const submissionData = res?.data?.data;
      const fetchedFields = submissionData?.pages?.[0]?.formFields ?? [];

      const updatedFormFields = fetchedFields.map((field: any) => ({
        ...field,
        gridCols: 4,
        disabled: !canWrite,
        type: field.field ? fieldTypeMapping[field.field.type] : "section",
        options: (field.field?.options || []).map((opt: any) => ({
          id: opt.id,
          name: opt.name,
          value: opt.id,
          label: opt.name,
        })),
      }));

      setFormFields(updatedFormFields);

      const formValues: { [key: string]: any } = {};
      fetchedFields.forEach((field: any) => {
        if (field.submittedValue !== null) {
          formValues[field.id] = field.submittedValue;
        }
      });
      if (submissionData.case_id) {
        formValues["case_id"] = submissionData.case_id;
      }

      reset({ fields: formValues });
    },
    [canWrite, reset]
  );

  useEffect(() => {
    const setupForm = async () => {
      if (!formModalOpen || !noticesConfig?.form_type_id) return;

      try {
        // Case 1: Editing existing notice
        if (editingNoticeId) {
          await fetchAndSetFormSubmission(editingNoticeId);
        }

        // Case 2: Creating new notice
        else {
          const structureRes = await getRequest(
            `/get-form/${noticesConfig.form_id}`
          );
          const formStructure = structureRes?.data?.data;
          const fetchedFields = formStructure?.pages?.[0]?.formFields ?? [];

          const updatedFormFields = fetchedFields.map((field: any) => ({
            ...field,
            gridCols: 4,
            disabled: !canWrite,
            type: field.field ? fieldTypeMapping[field.field.type] : "section",
            options: (field.field?.options || []).map((opt: any) => ({
              id: opt.id,
              name: opt.name,
              value: opt.id,
              label: opt.name,
            })),
          }));

          setFormFields(updatedFormFields);
          reset({ fields: {} });

          // fetch case dropdown options
          const caseRes = await getRequest(`/case/options`);
          const options = (caseRes?.data?.data || []).map((c: any) => ({
            label: c.case_id,
            value: c.id,
          }));
          setCaseOptions(options);
        }
      } catch (error) {
        toastApi.error("Failed to fetch form structure.");
        handleFetchError(error);
        closeModal();
      }
    };

    setupForm();
  }, [
    formModalOpen,
    editingNoticeId,
    noticesConfig?.form_type_id,
    canWrite,
    reset,
  ]);

  const openModal = useCallback(() => {
    setEditingNoticeId(null);
    reset({ fields: {} });
    setFormFields([]);
    setFormModalOpen(true);
  }, [reset]);

  const handleRowClick = (row: any) => {
    if (row?.form_submission_id) {
      setEditingNoticeId(row.form_submission_id);
      setFormModalOpen(true);
    }
  };

  const closeModal = useCallback(() => {
    setFormModalOpen(false);
    setEditingNoticeId(null);
    reset({ fields: {} });

    setFormFields([]);
  }, [reset]);

  const [addNoticeModule] = useAddNoticeModuleMutation();
  const [updateNoticeModule] = useUpdateNoticeModuleMutation();

  const handleFormSubmit = async (data: any) => {
    if (!noticesConfig?.form_id) {
      return toastApi.error("Configuration missing.");
    }

    const caseId = data.fields?.case_id;

    const transformedFormFields = formFields
      .map((field: any) =>
        normalizeFieldValue(field, data.fields?.[field.id], uploadedFiles)
      )
      .filter(Boolean);

    try {
      const formData = new FormData();
      formData.append("form_id", noticesConfig.form_id);

      if (caseId) {
        formData.append("case_id", caseId);
      }

      formData.append("formFields", JSON.stringify(transformedFormFields));

      Object.values(uploadedFiles || {}).forEach((files: File[]) => {
        files.forEach((file) => {
          formData.append("attachments", file);
        });
      });

      let response;
      if (editingNoticeId) {
        response = await updateNoticeModule({
          id: editingNoticeId,
          formData,
        }).unwrap();
      } else {
        response = await addNoticeModule(formData).unwrap();
      }

      toastApi.success(
        editingNoticeId
          ? response?.message || "Notice updated successfully!"
          : response?.message || "Notice created successfully!"
      );
      setUploadedFiles({});
      Object.values(fileInputRefs.current).forEach((inputEl) => {
        if (inputEl) inputEl.value = "";
      });
      await refetchNotices();
      if (editingNoticeId) {
        await fetchAndSetFormSubmission(editingNoticeId);
      } else {
        closeModal();
      }
    } catch (error) {
      handleError(error);
    }
  };

  return {
    pagination,
    setPagination,
    searchInput,
    setSearchInput,
    formModalOpen,
    editingNoticeId,

    noticesConfig,
    canWrite,
    noticesResponse,
    isLoading,
    columns,
    tableData,
    pageCount,
    totalRecords,
    formFields,
    caseOptions,
    formMethods,
    openModal,
    handleRowClick,
    closeModal,
    handleFormSubmit,
    uploadedFiles,
    setUploadedFiles,
    setFormFields,
    fileInputRefs,
    refetchNotices,
  };
};
