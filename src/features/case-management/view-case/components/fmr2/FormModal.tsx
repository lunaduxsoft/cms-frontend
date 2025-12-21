import React, { useEffect } from "react";
import { AlertTriangle, Inbox } from "lucide-react";
import { FormModalProps } from "@/data/interfaces/case/case-view.interface";
import { Skeleton } from "@/components/ui/skeleton";
import { FormRendererDF } from "@/components/forms/FormRendererDF";
import SheetModal from "@/components/ui/custom/sheet-modal";
import { SmallText } from "@/components/ui/custom/typography";
import { normalizeFields } from "@/features/case-management/utils/create-case.utils";

const FormModal: React.FC<FormModalProps> = ({
  isOpen,
  onClose,
  formName,
  processedForms,
  modalFormLoading,
  modalFormError,
  isSubmitting,
  onSubmit,
  register,
  control,
  errors,
  getValues,
  setValue,
  initialData,
  watchedValues,
  trigger,
  uploadedFiles,
  setUploadedFiles,
  onDocumentDeleted,
  onAttachmentDeleted,
  fileInputRefs,
  caseId,
  setError,
  clearErrors,
}) => {
  const isEditMode = initialData && initialData.form_submission_id;

  useEffect(() => {
    if (
      isOpen &&
      isEditMode &&
      processedForms.length > 0 &&
      !modalFormLoading
    ) {
      const valueMap = new Map<string, any>();
      initialData.pages?.forEach((page: any) => {
        page.formFields?.forEach((field: any) => {
          if (
            field.id &&
            field.submittedValue !== null &&
            field.submittedValue !== undefined
          ) {
            valueMap.set(field.id, field.submittedValue);
          }
        });
      });
      const allFormFields = processedForms.flatMap(
        (page) => page.formFields || []
      );
      setTimeout(() => {
        const fieldsToTrigger: string[] = [];
        allFormFields.forEach((field) => {
          if (valueMap.has(field.id)) {
            const fieldNameForFormHook = `fields.${field.id}`;
            let valueToSet = valueMap.get(field.id);
            if (
              field.type === "date" &&
              typeof valueToSet === "string" &&
              valueToSet
            ) {
              const date = new Date(valueToSet);
              valueToSet = !isNaN(date.getTime())
                ? date.toISOString().split("T")[0]
                : "";
            }
            if (field.type === "checkbox" && typeof valueToSet === "string") {
              valueToSet =
                valueToSet.toLowerCase() === "yes" ||
                valueToSet.toLowerCase() === "true";
            }
            setValue(fieldNameForFormHook, valueToSet, { shouldDirty: false });
            fieldsToTrigger.push(fieldNameForFormHook);
          }
        });
        if (fieldsToTrigger.length > 0) {
          trigger(fieldsToTrigger);
        }
      }, 0);
    }
  }, [
    isOpen,
    isEditMode,
    initialData,
    processedForms,
    modalFormLoading,
    setValue,
    trigger,
  ]);

  const modalTitleText = isEditMode
    ? `Edit ${formName} Entry`
    : `Add New ${formName} Entry`;

  const hasAnyFields = processedForms.some(
    (page) => page.formFields && page.formFields.length > 0
  );

  return (
    <SheetModal
      title={modalTitleText}
      isOpen={isOpen}
      onClose={onClose}
      hideFooter={!hasAnyFields}
      {...(hasAnyFields
        ? {
            onSave: () => {
              const form = document.getElementById(
                "sheet-form"
              ) as HTMLFormElement | null;
              if (form) form.requestSubmit();
            },
            saveText: "Submit",
            isSaving: isSubmitting,
          }
        : {})}
    >
      <div className="p-4 overflow-y-auto h-[calc(100vh-12vh)] pb-[12vh]">
        {modalFormLoading ? (
          <div className="space-y-6 grid grid-cols-2 gap-4">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="space-y-2">
                <Skeleton className="h-4 w-1/3" />
                <Skeleton className="h-10 w-full" />
              </div>
            ))}
          </div>
        ) : modalFormError ? (
          <div className="flex items-center gap-2 text-sm text-red-600 bg-red-50 p-3 rounded-md">
            <AlertTriangle className="h-5 w-5" />
            <span>{modalFormError}</span>
          </div>
        ) : processedForms.length > 0 ? (
          <form id="sheet-form" onSubmit={onSubmit} className="space-y-6">
            {processedForms.length === 0 ||
            processedForms.every((page) => !page.formFields?.length) ? (
              <div className="flex flex-col items-center justify-center gap-2 text-muted-foreground py-6">
                <Inbox className="w-6 h-6" />
                <SmallText>No fields available to display.</SmallText>
              </div>
            ) : (
              processedForms.map((page) => (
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
                    onDocumentDeleted={onDocumentDeleted}
                    onAttachmentDeleted={onAttachmentDeleted}
                    fileInputRefs={fileInputRefs}
                    caseId={caseId}
                    setError={setError}
                    clearErrors={clearErrors}
                  />
                </div>
              ))
            )}
          </form>
        ) : (
          <p className="text-gray-500 italic">No form data to display.</p>
        )}
      </div>
    </SheetModal>
  );
};

export default FormModal;
