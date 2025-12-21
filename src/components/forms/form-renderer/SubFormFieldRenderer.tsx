import React, {
  useState,
  useRef,
  useMemo,
  useCallback,
  useEffect,
} from "react";
import { FieldDF } from "@/data/interfaces/shared.interface";
import { Button } from "@/components/ui/button";
import { MoreVertical, Plus } from "lucide-react";
import {
  TooltipProvider,
  Tooltip,
  TooltipTrigger,
  TooltipContent,
} from "@/components/ui/tooltip";
import { CASE_MANAGEMENT_CONFIG } from "@/features/case-management/constants/case-management.constants";
import {
  Accordion,
  AccordionItem,
} from "@/components/ui/custom/custom-accordion";
import { useForm } from "react-hook-form";
import {
  deleteRequest,
  getRequest,
  postFormDataRequest,
} from "@/utils/api-functions";
import { fieldTypeMapping } from "@/features/case-management/utils/create-case.utils";
import { handleError } from "@/utils/shared.utils";
import { FormRendererDF } from "../FormRendererDF";
import SheetModal from "@/components/ui/custom/sheet-modal";
import { useParams } from "react-router-dom";
import { PaginationState } from "@tanstack/react-table";
import { buildNoticeColumns } from "@/components/table/columns/modules/noticesColumns";
import { EntityHierarchyDataTable } from "@/components/table/EntityHierarchyDataTable";
import { normalizeFieldValue } from "@/features/case-management/utils/view-case.utils";
import { toastApi } from "@/components/toast/ToastProvider";
import FormSkeleton from "@/components/ui/skeleton/FormSkeleton";
import ConfirmationModal from "@/components/ui/custom/confirmation-modal";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";

interface SubFormFieldRendererProps {
  field: FieldDF;
  canWrite?: boolean;
  viewMode?: boolean;
}

export const SubFormFieldRenderer: React.FC<SubFormFieldRendererProps> = ({
  field,
  canWrite = true,
  viewMode = false,
}) => {
  const { id: caseId } = useParams();
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [subFormFields, setSubFormFields] = useState<FieldDF[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<Record<string, File[]>>(
    {}
  );
  const [selectedRow, setSelectedRow] = useState<any | null>(null);
  const fileInputRefs = useRef<Record<string, HTMLInputElement | null>>({});
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });
  const [submittedFormsData, setSubmittedFormsData] = useState<{
    data?: any[];
    pagination?: any;
  }>({});

  const isEditMode = Boolean(selectedRow?.submissionId);

  const subFormForm = useForm({
    defaultValues: {
      fields: {},
    },
    mode: "onChange",
  });

  const {
    control,
    formState: { errors, dirtyFields },
    handleSubmit: handleFormSubmit,
    setValue,
    watch,
    getValues,
    reset,
    register,
  } = subFormForm;

  const watchedValues = watch();

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

  const fetchSubFormTableData = async () => {
    if (!caseId || !field.subFormId) {
      console.error("Missing caseId or subFormId");
      return;
    }

    try {
      setIsLoading(true);
      const page = pagination.pageIndex + 1;
      const limit = pagination.pageSize;

      const response = await getRequest(
        `/case-sub-form-submissions?caseId=${caseId}&formId=${field.subFormId}&page=${page}&limit=${limit}`
      );

      setSubmittedFormsData({
        data: response?.data?.data || [],
        pagination: response?.data?.pagination || {},
      });
    } catch (error) {
      handleError(error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchSubFormFields = async () => {
    if (!field.subFormId) {
      console.error("No subFormId found");
      return;
    }

    try {
      setIsLoading(true);
      const response = await getRequest(`/get-form/${field.subFormId}`);
      const { data } = response.data;
      const fetchedFields = data?.pages?.[0]?.formFields ?? [];

      const updatedSubFormFields = fetchedFields.map((subField: any) => {
        if (!subField.field && subField.form_field_type !== "SUBFORM") {
          return {
            id: subField.id,
            name: subField.name,
            type: "section",
            gridCols: 4,
          };
        }
        if (!subField.field && subField.form_field_type === "SUBFORM") {
          return {
            id: subField.id,
            name: subField.name,
            type: "subForm",
            gridCols: 4,
            subFormId: subField.sub_form_id,
          };
        }

        return {
          ...subField,
          gridCols: 4,
          disabled: !canWrite,
          type: fieldTypeMapping[subField.field.type] || "text",
          options: (subField.field.options || []).map((option: any) => ({
            id: option?.id,
            value: option?.id,
            name: option.name,
            label: option?.name,
          })),
          attachments: [],
        };
      });

      setSubFormFields(updatedSubFormFields);
    } catch (error) {
      handleError(error);
    } finally {
      setIsLoading(false);
    }
  };

  const loadSubmissionData = useCallback(async () => {
    if (!selectedRow?.submissionId || !field.subFormId) return;

    try {
      setIsLoading(true);
      const response = await getRequest(`/get-form/${field.subFormId}`);
      const { data } = response.data;
      const fetchedFields = data?.pages?.[0]?.formFields ?? [];

      let updatedFormFields = fetchedFields.map((subField: any) => {
        if (!subField.field && subField.form_field_type !== "SUBFORM") {
          return {
            id: subField.id,
            name: subField.name,
            type: "section",
            gridCols: 4,
          };
        }
        if (!subField.field && subField.form_field_type === "SUBFORM") {
          return {
            id: subField.id,
            name: subField.name,
            type: "subForm",
            gridCols: 4,
            subFormId: subField.sub_form_id,
          };
        }

        return {
          ...subField,
          gridCols: 4,
          disabled: !canWrite,
          type: fieldTypeMapping[subField.field.type] || "text",
          options: (subField.field.options || []).map((option: any) => ({
            id: option?.id,
            value: option?.id,
            name: option.name,
            label: option?.name,
          })),
          attachments: [],
        };
      });

      const formValues: { [key: string]: any } = {};

      const submissionResponse = await getRequest(
        `/individual-form-submission/${selectedRow.submissionId}`
      );
      const submissionData = submissionResponse?.data?.data;
      const pages = submissionData?.pages || [];

      if (pages.length > 0) {
        const submissionFields = pages[0].formFields;
        updatedFormFields = updatedFormFields.map((f: any) => {
          const matchingSubmission = submissionFields.find(
            (sf: any) => sf.id === f.id
          );
          if (!matchingSubmission) return f;

          if (matchingSubmission.submittedValue !== null) {
            if (
              f.type === "date" &&
              typeof matchingSubmission.submittedValue === "string"
            ) {
              formValues[f.id] = new Date(matchingSubmission.submittedValue);
            } else {
              formValues[f.id] = matchingSubmission.submittedValue;
            }
          }

          if (
            Array.isArray(matchingSubmission.attachments) &&
            matchingSubmission.attachments.length > 0
          ) {
            return { ...f, attachments: matchingSubmission.attachments };
          }
          return f;
        });
      }

      setSubFormFields(updatedFormFields);
      reset({ fields: formValues });
    } catch (error) {
      toastApi.error("Failed to load submission data.");
      handleError(error);
    } finally {
      setIsLoading(false);
    }
  }, [selectedRow, field.subFormId, reset, canWrite]);

  useEffect(() => {
    if (isSheetOpen && isEditMode) {
      loadSubmissionData();
    }
  }, [isSheetOpen, isEditMode, loadSubmissionData]);

  const handleDeleteClick = (submissionId: string) => {
    setDeleteTargetId(submissionId);
    setIsDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTargetId) return;
    setIsConfirmingDelete(true);

    try {
      const response = await deleteRequest(`/${deleteTargetId}`);

      if (!response?.success) {
        toastApi.error(response?.error || "Failed to delete entry.");
        return;
      }

      toastApi.success(response?.data?.message || "Form Submission deleted");
      setIsDeleteModalOpen(false);
      await fetchSubFormTableData();
    } catch (error) {
      handleError(error);
    } finally {
      setIsConfirmingDelete(false);
      setDeleteTargetId(null);
    }
  };

  const columns = useMemo(() => {
    const headers = submittedFormsData?.data?.[0]?.columns || [];
    const rows = submittedFormsData?.data?.[0]?.rows || [];

    return buildNoticeColumns(headers, rows, {
      excludeHeaders: [],
      truncateLength: 30,
      maxCellWidth: "max-w-[220px]",
    });
  }, [submittedFormsData]);

  const columnsWithActions = useMemo(() => {
    if (!columns?.length) return [];

    const actionColumn = {
      accessorKey: "actions",
      header: "",
      enableSorting: false,
      cell: ({ row }: any) => {
        const submissionId = row.original?.form_submission_id;
        if (!submissionId) return null;

        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon">
                <MoreVertical className="w-4 h-4" />
              </Button>
            </DropdownMenuTrigger>

            <DropdownMenuContent align="start">
              <DropdownMenuItem
                onClick={(e) => {
                  e.stopPropagation();
                  handleDeleteClick(submissionId);
                }}
              >
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        );
      },
    };

    if (viewMode) {
      return [...columns];
    }

    return [actionColumn, ...columns];
  }, [columns, viewMode, handleDeleteClick]);

  const tableData = useMemo(
    () => submittedFormsData?.data?.[0]?.rows ?? [],
    [submittedFormsData]
  );

  const pageCount = submittedFormsData?.pagination?.totalPages ?? 0;
  const totalRecords = submittedFormsData?.pagination?.totalRecords ?? 0;

  const handleAddNewClick = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    setSelectedRow(null);
    reset({ fields: {} });
    setUploadedFiles({});
    await fetchSubFormFields();
    setIsSheetOpen(true);
  };

  const handleSheetClose = () => {
    setIsSheetOpen(false);
    setSelectedRow(null);
    reset({ fields: {} });
    setUploadedFiles({});
  };

  const handleAttachmentDeleted = (fieldId: string, attachmentId: string) => {
    setSubFormFields((prevFields) =>
      prevFields.map((field) => {
        if (field.id === fieldId) {
          return {
            ...field,
            attachments: (field.attachments || []).filter(
              (att: any) => att.id !== attachmentId
            ),
          };
        }
        return field;
      })
    );
  };

  const onSubmit = async (_data: any) => {
    if (!field.subFormId || !caseId) {
      toastApi.error("Missing required form or case information.");
      return;
    }
    if (isEditMode && !selectedRow?.submissionId) {
      toastApi.error("Submission ID is missing for update.");
      return;
    }

    const currentValues = getValues("fields") as Record<string, any>;
    const dirtyFieldIds = Object.keys(dirtyFields.fields || {});

    const changedFields = subFormFields.filter((formField: any) => {
      const fieldId = formField.id;
      if (
        formField.field?.type === "FILE_UPLOAD" &&
        uploadedFiles[fieldId]?.length
      ) {
        return true;
      }
      return dirtyFieldIds.includes(fieldId);
    });

    const transformedFormFields = changedFields
      .map((formField: any) =>
        normalizeFieldValue(
          formField,
          currentValues[formField.id],
          uploadedFiles
        )
      )
      .filter(Boolean);

    const hasFilesToUpload = Object.values(uploadedFiles).some(
      (list) => list.length > 0
    );

    if (transformedFormFields.length === 0 && !hasFilesToUpload) {
      toastApi.info("No changes to submit.");
      return;
    }

    const payload = new FormData();
    payload.append("formFields", JSON.stringify(transformedFormFields));

    Object.values(uploadedFiles).forEach((files: File[]) => {
      files.forEach((file) => payload.append("attachments", file));
    });

    const url = isEditMode
      ? `/update-form-submission/${selectedRow.submissionId}`
      : "/submit-case-sub-form";

    if (!isEditMode) {
      payload.append("case_id", caseId);
      payload.append("form_id", field.subFormId);
    } else {
      payload.append("form_id", field.subFormId);
    }

    try {
      const response = isEditMode
        ? await postFormDataRequest(url, payload, undefined, "PUT")
        : await postFormDataRequest(url, payload);

      if (response?.data?.error || response?.data?.statusCode >= 400) {
        toastApi.error(
          response.data.message || "An error occurred during submission."
        );
        handleError(response.data);
        return;
      }

      toastApi.success(
        response?.data?.message ||
          (isEditMode
            ? "Subform updated successfully!"
            : "Subform submitted successfully!")
      );

      setUploadedFiles({});
      Object.values(fileInputRefs.current).forEach((inputEl) => {
        if (inputEl) inputEl.value = "";
      });

      await fetchSubFormTableData();

      if (isEditMode) {
        await loadSubmissionData();
      } else {
        handleSheetClose();
      }
    } catch (error) {
      handleError(error);
    }
  };

  const handleRowClick = (row: any) => {
    if (!canWrite || viewMode) return;
    const submissionId = row?.form_submission_id;
    if (submissionId) {
      setSelectedRow({ submissionId });
      setIsSheetOpen(true);
    }
  };

  const extraActions = (
    <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <div className="inline-block">
              <Button
                onClick={handleAddNewClick}
                disabled={!canWrite || isLoading || viewMode}
                className={`${viewMode && "hidden"}`}
              >
                <Plus className="h-4 w-4" />
                Add New
              </Button>
            </div>
          </TooltipTrigger>
          {!canWrite && (
            <TooltipContent>
              <p>{CASE_MANAGEMENT_CONFIG.PERMISSIONS.NO_PERMISSION}</p>
            </TooltipContent>
          )}
        </Tooltip>
      </TooltipProvider>
    </div>
  );

  return (
    <>
      <div className="w-full lg:col-span-4 mb-2">
        <Accordion
          initialExpanded={[`subform-${field.id}`]}
          allowMultiple={false}
        >
          <AccordionItem
            itemKey={`subform-${field.id}`}
            label={field.name || field.label || "Form"}
            extraActions={extraActions}
            onToggle={(isOpen) => {
              if (isOpen) fetchSubFormTableData();
            }}
          >
            <div className="mt-2">
              <EntityHierarchyDataTable
                data={tableData}
                columnConfig={{
                  columns: columnsWithActions,
                  showColumnVisibilityToggle: false,
                }}
                paginationConfig={{
                  pagination: pagination,
                  onPaginationChange: setPagination,
                  pageCount: pageCount,
                  totalRecords: totalRecords,
                }}
                isLoading={isLoading}
                displayConfig={{
                  onRowClick: handleRowClick,
                  showHeaderTopBorder: false,
                  mainClass: "flex-1 min-h-[500px]",
                  shrinkPagination: viewMode,
                }}
                visibilityConfig={{
                  hideTopbar: true,
                  canWrite: canWrite,
                }}
              />
            </div>
          </AccordionItem>
        </Accordion>
      </div>

      <SheetModal
        isOpen={isSheetOpen}
        onClose={handleSheetClose}
        title={field.name || field.label || "Form"}
        onSave={handleFormSubmit(onSubmit)}
        saveText={isEditMode ? "Update" : "Submit"}
        hideFooter={!canWrite}
      >
        <div className="space-y-4 p-6 overflow-y-auto min-h-0 h-full">
          {isLoading ? (
            <FormSkeleton fields={subFormFields.length} columns={1} />
          ) : (
            <FormRendererDF
              fields={subFormFields}
              control={control}
              errors={errors}
              register={register}
              setValue={setValue}
              getValues={getValues}
              watchedValues={watchedValues}
              uploadedFiles={uploadedFiles}
              setUploadedFiles={setUploadedFiles}
              fileInputRefs={fileInputRefs}
              onAttachmentDeleted={handleAttachmentDeleted}
              viewMode={!canWrite}
            />
          )}
        </div>
      </SheetModal>
      <ConfirmationModal
        open={isDeleteModalOpen}
        onOpenChange={setIsDeleteModalOpen}
        title="Delete Entry?"
        description="Are you sure you want to delete this entry? This action cannot be undone."
        onConfirm={handleConfirmDelete}
        onCancel={() => setIsDeleteModalOpen(false)}
        isConfirming={isConfirmingDelete}
        confirmText="Delete"
      />
    </>
  );
};
