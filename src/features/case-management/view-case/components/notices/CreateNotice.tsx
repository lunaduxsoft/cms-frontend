import React, { useState, useEffect, useCallback, useRef } from "react";
import { useForm } from "react-hook-form";
import SheetModal from "@/components/ui/custom/sheet-modal";
import { Skeleton } from "@/components/ui/skeleton";
import { FormRendererDF } from "@/components/forms/FormRendererDF";
import {
  useAddNoticeModuleMutation,
  useGetNoticeConfigQuery,
  useUpdateNoticeModuleMutation,
} from "@/store/workspace_settings/modules/noticesModuleApiSlice";
import { getRequest } from "@/utils/api-functions";
import { handleError, handleFetchError } from "@/utils/shared.utils";
import { fieldTypeMapping } from "@/features/case-management/utils/create-case.utils";
import { normalizeFieldValue } from "@/features/case-management/utils/view-case.utils";
import { usePermissions } from "@/routes/context/PermissionContext";
import { actionPermissions } from "@/routes/constants/permissionRouteMapping";
import { toastApi } from "@/components/toast/ToastProvider";

interface CreateNoticeProps {
  isOpen: boolean;
  onClose: () => void;
  caseId: string;
  onSuccess: () => void;
  noticeId?: string | null;
  noticeMappingId?: string | null;
}

const CreateNotice: React.FC<CreateNoticeProps> = ({
  isOpen,
  onClose,
  caseId,
  onSuccess,
  noticeId,
}) => {
  const isEditMode = Boolean(noticeId);
  const { hasPermission } = usePermissions();
  const canWrite = hasPermission(actionPermissions.MANAGE_NOTICES);
  const canRead = hasPermission(actionPermissions.VIEW_NOTICES);
  const fileInputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const {
    register,
    control,
    formState: { errors, dirtyFields },
    getValues,
    setValue,
    watch,
    handleSubmit,
    reset,
  } = useForm<any>({ defaultValues: { fields: {} }, mode: "onChange" });

  const watchedValues = watch();
  const [formFields, setFormFields] = useState<any[]>([]);
  const [uploadedFiles, setUploadedFiles] = useState<Record<string, File[]>>(
    {}
  );
  const { data: configData, isLoading: isLoadingConfig } =
    useGetNoticeConfigQuery();
  const noticesConfig = configData?.data;

  const [isFetchingForm, setIsFetchingForm] = useState(false);

  const loadNoticeData = useCallback(async () => {
    if (!noticesConfig?.form_id) return;

    setIsFetchingForm(true);
    try {
      const response = await getRequest(`/get-form/${noticesConfig.form_id}`);
      const { data } = response.data;
      const fetchedFields = data?.pages?.[0]?.formFields ?? [];

      let updatedFormFields = fetchedFields.map((field: any) => {
        if (!field.field) return { ...field, type: "section", gridCols: 4 };
        return {
          ...field,
          gridCols: 4,
          disabled: !canWrite,
          type: fieldTypeMapping[field.field.type] || "text",
          options: (field.field.options || []).map((option: any) => ({
            id: option?.id,
            value: option?.id,
            label: option?.name,
            name: option?.name,
          })),
        };
      });

      const formValues: { [key: string]: any } = {};

      if (isEditMode && noticeId) {
        const submissionResponse = await getRequest(
          `/individual-form-submission/${noticeId}`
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
      }
      setFormFields(updatedFormFields);
      reset({ fields: formValues });
    } catch (error) {
      toastApi.error("Failed to load notice form.");
      handleFetchError(error);
    } finally {
      setIsFetchingForm(false);
    }
  }, [noticesConfig, isEditMode, noticeId, reset, canWrite]);

  useEffect(() => {
    if (isOpen) {
      loadNoticeData();
    }
  }, [isOpen, loadNoticeData]);

  const handleClose = useCallback(() => {
    reset({ fields: {} });
    onClose();
  }, [reset, onClose]);

  const handleAttachmentDeleted = (fieldId: string, attachmentId: string) => {
    setFormFields((prevFields) =>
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

  const [addNoticeModule] = useAddNoticeModuleMutation();
  const [updateNoticeModule] = useUpdateNoticeModuleMutation();

  const handleNoticeSubmission = async (_data: any) => {
    if (!noticesConfig?.form_id) {
      toastApi.error("Configuration missing. Cannot submit notice.");
      return;
    }
    const currentValues = getValues("fields");
    const dirtyFieldIds = Object.keys(dirtyFields.fields || {});
    const changedFields = formFields.filter((field: any) => {
      const fieldId = field.id;

      if (
        field.field?.type === "FILE_UPLOAD" &&
        uploadedFiles[fieldId]?.length
      ) {
        return true;
      }

      if (dirtyFieldIds.includes(fieldId)) {
        return true;
      }

      return false;
    });

    const transformedFormFields = changedFields
      .map((field: any) =>
        normalizeFieldValue(field, currentValues?.[field.id], uploadedFiles)
      )
      .filter(Boolean);

    const formData = new FormData();
    formData.append("form_id", noticesConfig.form_id);
    formData.append("formFields", JSON.stringify(transformedFormFields));
    if (!isEditMode && caseId) formData.append("case_id", caseId);

    Object.values(uploadedFiles || {}).forEach((files: File[]) => {
      files.forEach((file) => formData.append("attachments", file));
    });

    try {
      let response;
      if (isEditMode && noticeId) {
        response = await updateNoticeModule({
          id: noticeId,
          formData,
        }).unwrap();
      } else {
        response = await addNoticeModule(formData).unwrap();
      }

      toastApi.success(
        response?.message ||
          (isEditMode
            ? "Notice updated successfully!"
            : "Notice created successfully!")
      );

      setUploadedFiles({});
      Object.values(fileInputRefs.current).forEach((inputEl) => {
        if (inputEl) inputEl.value = "";
      });

      if (isEditMode) {
        await loadNoticeData();
      }

      onSuccess?.();
      if (!isEditMode) handleClose();
    } catch (error) {
      handleError(error);
    }
  };

  const isLoading = isLoadingConfig || isFetchingForm;

  return (
    <>
      <SheetModal
        title={
          canWrite ? (isEditMode ? "Edit Notice" : "New Notice") : "View Notice"
        }
        isOpen={isOpen && (canRead || canWrite)}
        onClose={handleClose}
        onSave={handleSubmit(handleNoticeSubmission)}
        saveText="Submit"
        hideFooter={!canWrite}
      >
        <div className="p-6 overflow-auto h-[calc(100vh-120px)]">
          {isLoading ? (
            <div className="space-y-4">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
          ) : (
            <>
              <form>
                <FormRendererDF
                  fields={formFields}
                  register={register}
                  setValue={setValue}
                  control={control}
                  errors={errors}
                  getValues={getValues}
                  watchedValues={watchedValues}
                  uploadedFiles={uploadedFiles}
                  setUploadedFiles={setUploadedFiles}
                  onAttachmentDeleted={handleAttachmentDeleted}
                  fileInputRefs={fileInputRefs}
                />
              </form>
            </>
          )}
        </div>
      </SheetModal>
    </>
  );
};

export default CreateNotice;
