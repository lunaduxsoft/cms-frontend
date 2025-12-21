import { RMFormRenderer } from "@/components/request-management/RMFormRenderer";
import SearchSelect, { Option } from "@/components/ui/custom/search-select";
import CancelButton from "@/components/ui/custom/cancel-button";
import SubmitButton from "@/components/ui/custom/submit-button";
import { Label } from "@/components/ui/label";
import React from "react";
import {
  Control,
  FieldErrors,
  UseFormClearErrors,
  UseFormGetValues,
  UseFormHandleSubmit,
  UseFormRegister,
  UseFormSetError,
  UseFormSetValue,
} from "react-hook-form";
import { Skeleton } from "@/components/ui/skeleton";

interface FormPanelProps {
  requestTypeOptions: Option[];
  selectedTypeId: string;
  setSelectedTypeId: (id: string) => void;
  transformedFields: any[];
  isDirty: boolean;
  register: UseFormRegister<any>;
  control: Control<any>;
  setValue: UseFormSetValue<any>;
  getValues: UseFormGetValues<any>;
  errors: FieldErrors<any>;
  watchedValues: any;
  fileInputRefs: React.MutableRefObject<
    Record<string, HTMLInputElement | null>
  >;
  handleCancel: () => void;
  handleSave: () => void;
  handleSubmit: UseFormHandleSubmit<any>;
  loading: boolean;
  setError: UseFormSetError<any>;
  clearErrors: UseFormClearErrors<any>;
  fieldsDisabled: boolean;
  isCancellingRef: React.MutableRefObject<boolean>;
}

const FormPanel: React.FC<FormPanelProps> = ({
  requestTypeOptions,
  selectedTypeId,
  setSelectedTypeId,
  transformedFields,
  isDirty,
  control,
  setValue,
  getValues,
  errors,
  watchedValues,
  fileInputRefs,
  handleCancel,
  handleSave,
  handleSubmit,
  loading,
  setError,
  clearErrors,
  fieldsDisabled,
  isCancellingRef,
}) => {
  console.log(isDirty);

  return (
    <div className="relative h-full w-[60%]">
      <div className="p-6 px-8 min-h-0 h-full overflow-y-auto">
        <div className="mb-3 border-b pb-6">
          <Label className="mb-[2px]">
            Request Type<span className="text-red-500 ml-1">*</span>
          </Label>
          <SearchSelect
            options={requestTypeOptions}
            value={selectedTypeId}
            placeholder="Select Request Type"
            onValueChange={(val) => setSelectedTypeId(val as string)}
            search={true}
            disabled
          />
        </div>
        <div className={isDirty ? "pb-14" : ""}>
          {loading ? (
            <div className="grid gap-4">
              {Array.from({ length: 10 }).map((_, i) => (
                <div key={i} className="space-y-2">
                  <Skeleton className="h-4 w-1/4" />
                  <Skeleton className="h-10 w-full" />
                </div>
              ))}
            </div>
          ) : (
            <RMFormRenderer
              fields={transformedFields}
              setValue={setValue}
              control={control}
              errors={errors}
              getValues={getValues}
              watchedValues={watchedValues}
              uploadedFiles={{}}
              setUploadedFiles={() => {}}
              onAttachmentDeleted={() => {}}
              fileInputRefs={fileInputRefs}
              viewMode={fieldsDisabled}
              setError={setError}
              clearErrors={clearErrors}
              isCancellingRef={isCancellingRef}
            />
          )}
        </div>
      </div>
      {isDirty && (
        <div className="sticky bottom-0 w-full bg-white border-t p-2 flex justify-end gap-3 shadow-md">
          <CancelButton variant="outline" onClick={handleCancel}>
            Cancel
          </CancelButton>
          <SubmitButton onClick={handleSubmit(handleSave)}>Save</SubmitButton>
        </div>
      )}
    </div>
  );
};

export default FormPanel;
