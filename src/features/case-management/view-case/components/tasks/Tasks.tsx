import {
  Task,
  tasksColumns,
} from "@/components/table/columns/case-management/tasksColumns";
import SheetModal from "@/components/ui/custom/sheet-modal";
import {
  normalizeFields,
  validateFormFields,
} from "@/features/case-management/utils/create-case.utils";
import {
  useGetCaseTasksQuery,
  useLazyGetTaskByIdQuery,
} from "@/store/case-management/caseManagementApiSlice";
import { PaginationState } from "@tanstack/react-table";
import React, { useMemo, useState, useRef, useCallback } from "react";
import { useForm } from "react-hook-form";
import { toastApi } from "@/components/toast/ToastProvider";
import { postFormDataRequest, getRequest } from "@/utils/api-functions";
import { handleError } from "@/utils/shared.utils";
import { EntityHierarchyDataTable } from "@/components/table/EntityHierarchyDataTable";
import { DynamicFormRenderer } from "@/components/forms/form-renderer/core/DynamicFormRenderer";
import { FormEntryType } from "@/data/enums/forms.enums";
import { transformFieldsForRenderer } from "@/components/forms/form-renderer/utils/fieldTransformer";
import { normalizeFieldValue } from "@/components/forms/form-renderer/utils/normalize";

interface TaskFormData {
  fields: Record<string, any>;
}

interface TasksProps {
  caseId: string;
}

const Tasks: React.FC<TasksProps> = ({ caseId }) => {
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });

  const {
    data: tasksResponse,
    isLoading,
    refetch,
  } = useGetCaseTasksQuery({
    page: pagination.pageIndex + 1,
    limit: pagination.pageSize,
  });

  const pageCount = tasksResponse?.pagination?.totalPages ?? -1;
  const totalRecords = tasksResponse?.pagination?.totalRecords ?? 0;
  const tableData = tasksResponse?.data || [];

  const columns = useMemo(() => tasksColumns(), []);
  const [getTaskById] = useLazyGetTaskByIdQuery();

  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [taskFormData, setTaskFormData] = useState<any>(null);
  const [submissionId, setSubmissionId] = useState<string | null>(null);
  const [_formLoading, setFormLoading] = useState(false);
  const [_formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formId, setFormId] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
    getValues,
    setValue,
    watch,
    reset,
  } = useForm<TaskFormData>({ mode: "onChange" });

  const watchedValues = watch();
  const [uploadedFiles, setUploadedFiles] = useState<Record<string, File[]>>(
    {}
  );
  const fileInputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const handleRowClick = async (rowData: Task) => {
    reset();
    setUploadedFiles({});
    setSelectedTask(rowData);
    setFormLoading(true);
    setFormError(null);
    setSubmissionId(null);
    setFormId(null);

    try {
      const taskDetails = await getTaskById({
        id: rowData.id,
        caseId,
      }).unwrap();
      const fetchedFormId = taskDetails?.data?.form?.id;
      setFormId(fetchedFormId);
      let formResponse;

      if (
        rowData.status === "IN_PROGRESS" &&
        rowData.form_submission?.[0]?.id
      ) {
        const submissionId = rowData.form_submission[0].id;
        const submissionResponse = await getRequest(
          `/individual-form-submission/${submissionId}?caseId=${caseId}`
        );
        if (submissionResponse.success) {
          formResponse = submissionResponse.data.data;
          setSubmissionId(submissionId);
        } else {
          toastApi.error("Failed to fetch submission data.");
          return;
        }
      } else if (rowData.status === "NEW") {
        formResponse = taskDetails.data.form;
      } else {
        toastApi.warning("This task cannot be opened.");
        return;
      }

      setTaskFormData(formResponse);
      setIsModalOpen(true);
    } catch (error) {
      handleError(error);
    } finally {
      setFormLoading(false);
    }
  };

  const handleSubmitForm = useCallback(
    async (data: TaskFormData) => {
      if (!selectedTask) {
        toastApi.warning("No task selected.");
        return;
      }
      setIsSubmitting(true);

      const editableFields =
        taskFormData?.pages?.flatMap((page: any) =>
          (page.formFields || []).filter(
            (field: any) => !field.validation_rules?.disable
          )
        ) || [];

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
        .map((field: any) =>
          normalizeFieldValue(field, data.fields?.[field.id], uploadedFiles)
        )
        .filter(Boolean);

      const hasFilledField = payloadFormFields.some((field: any) => {
        if (field.rawValue != null && field.rawValue !== "") return true;
        if (Array.isArray(field.filenames) && field.filenames.length > 0)
          return true;
        return false;
      });

      if (!hasFilledField) {
        toastApi.warning("Cannot submit an empty form.");
        setIsSubmitting(false);
        return;
      }

      const formData = new FormData();
      if (formId) formData.append("form_id", formId);
      formData.append("formFields", JSON.stringify(payloadFormFields));
      if (selectedTask.status === "NEW") {
        formData.append("task_id", selectedTask.id);
        if (selectedTask.case_id)
          formData.append("case_id", selectedTask.case_id);
      }

      Object.values(uploadedFiles).forEach((files) => {
        files.forEach((file) => formData.append("attachments", file));
      });

      try {
        let response;
        if (selectedTask.status === "IN_PROGRESS" && submissionId) {
          response = await postFormDataRequest(
            `/update-form-submission/${submissionId}`,
            formData,
            undefined,
            "PUT"
          );
        } else {
          response = await postFormDataRequest("/tasks", formData);
        }

        if (response.success) {
          toastApi.success("Form saved successfully!");
          reset();
          setUploadedFiles({});
          Object.values(fileInputRefs.current).forEach((input) => {
            if (input) input.value = "";
          });
          await refetch();
          setIsModalOpen(false);
        } else {
          toastApi.error("Failed to save form.");
        }
      } catch (error: any) {
        handleError(error);
      } finally {
        setIsSubmitting(false);
      }
    },
    [selectedTask, taskFormData, getValues, uploadedFiles, reset, submissionId]
  );

  const fieldsForRenderer = useMemo(() => {
    const allFields =
      taskFormData?.pages?.flatMap((page: any) => page.formFields) || [];
    if (allFields.length === 0) return [];

    const transformedFields = transformFieldsForRenderer(
      allFields,
      taskFormData?.form_entry_type || FormEntryType.SINGLE,
      4
    );
    return normalizeFields(transformedFields);
  }, [taskFormData]);

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 flex flex-col min-h-0">
        <EntityHierarchyDataTable
          data={tableData}
          columnConfig={{ columns, showColumnVisibilityToggle: false }}
          paginationConfig={{
            pagination,
            onPaginationChange: setPagination,
            pageCount,
            totalRecords,
          }}
          isLoading={isLoading}
          displayConfig={{
            onRowClick: handleRowClick,
            showHeaderTopBorder: false,
          }}
          visibilityConfig={{ hideTopbar: true }}
        />
      </div>

      <SheetModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Task Details"
        onSave={handleSubmit(handleSubmitForm)}
        isSaving={isSubmitting}
      >
        <div className="p-6 h-full overflow-y-scroll">
          <DynamicFormRenderer
            fields={fieldsForRenderer}
            register={register}
            control={control}
            errors={errors}
            getValues={getValues}
            watchedValues={watchedValues}
            setValue={setValue}
            uploadedFiles={uploadedFiles}
            setUploadedFiles={setUploadedFiles}
            fileInputRefs={fileInputRefs}
          />
        </div>
      </SheetModal>
    </div>
  );
};

export default Tasks;
