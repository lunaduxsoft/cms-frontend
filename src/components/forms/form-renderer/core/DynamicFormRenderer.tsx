import React, { RefObject } from "react";
import {
  Control,
  FieldErrors,
  UseFormSetValue,
  UseFormSetError,
  UseFormClearErrors,
  UseFormRegister,
} from "react-hook-form";
import { cn } from "@/lib/utils";
import { getColSpanClass } from "@/utils/shared.utils";
import { ExtraSmallText } from "@/components/ui/custom/typography";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { InfoIcon } from "lucide-react";
import { renderUniqueError } from "@/utils/forms.utils";
import { useFormEngine } from "./useFormEngine";
import { FieldRenderer } from "./FieldRenderer";
import { FieldDF } from "@/features/masters/forms/types/forms.types";
import { FieldMasterType } from "@/data/enums/forms.enums";
import FieldLabel from "@/components/ui/custom/field-label";

interface DynamicFormRendererProps {
  fields: FieldDF[];
  control: Control<any>;
  register: UseFormRegister<any>;
  errors: FieldErrors<{ fields: Record<string, any> }>;
  getValues?: any;
  setValue: UseFormSetValue<any>;
  watchedValues?: {
    fields?: Record<string, any>;
  };
  updateRowData?: any;
  viewMode?: boolean;
  truncate?: boolean;
  fieldRefs?: RefObject<Record<string, HTMLDivElement | null>>;
  uploadedFiles?: Record<string, File[]>;
  setUploadedFiles?: React.Dispatch<
    React.SetStateAction<Record<string, File[]>>
  >;
  onDocumentDeleted?: () => void;
  onAttachmentDeleted?: (fieldId: string, attachmentId: string) => void;
  fileInputRefs?: React.MutableRefObject<
    Record<string, HTMLInputElement | null>
  >;
  caseId?: string;
  caseSystemId?: string;
  setError?: UseFormSetError<any>;
  clearErrors?: UseFormClearErrors<any>;
}

export const DynamicFormRenderer: React.FC<DynamicFormRendererProps> = (
  props
) => {
  const {
    fields,
    control,
    errors,
    viewMode,
    watchedValues,
    fieldRefs,
    register,
  } = props;
  const { processedFields, uniqueErrors } = useFormEngine(fields, props);
  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 no-scrollbar">
      {processedFields.map((field, index) => {
        const fieldError = errors.fields?.[field.id];
        const highlight = field.parsedValidationRules?.highlight === true;
        const showLabelStar = field?.required || field?.rules?.required;

        if (field.hidden) return null;

        const isCheckbox = field.type === FieldMasterType.CHECKBOX_SINGLE;
        const isSection = field.type === "SECTION";

        if (isSection) {
          return (
            <React.Fragment key={field.id || index}>
              <div
                ref={(el) => {
                  if (fieldRefs?.current) {
                    fieldRefs.current[field.id] = el;
                  }
                }}
                className="lg:col-span-4 mb-2 border-b border-[#BED5FF] text-primary py-2"
              >
                <span>{field.name || field.label}</span>
              </div>
            </React.Fragment>
          );
        }

        return (
          <React.Fragment key={field.id || index}>
            <div
              ref={(el) => {
                if (fieldRefs?.current) {
                  fieldRefs.current[field.id] = el;
                }
              }}
              className={cn(
                "w-full transition-all",
                getColSpanClass(field.gridCols),
                highlight &&
                  "border-1 border-[#BED5FF] rounded-md shadow-sm p-2 pb-3"
              )}
            >
              {!isCheckbox && (
                <div className="flex items-center gap-1">
                  <FieldLabel
                    htmlFor={field.id}
                    showStar={showLabelStar}
                    className={cn(highlight && "text-primary")}
                  >
                    {field.label}
                  </FieldLabel>
                  {field.tooltip && (
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <span className="cursor-help">
                            <InfoIcon className="h-3 w-3 text-muted" />
                          </span>
                        </TooltipTrigger>
                        <TooltipContent side="right" sideOffset={5}>
                          <p>{field.tooltip}</p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  )}
                </div>
              )}

              <FieldRenderer
                field={field}
                control={control}
                register={register}
                viewMode={viewMode}
                watchedValues={watchedValues}
                setValue={props.setValue}
                getValues={props.getValues}
                setError={props.setError}
                clearErrors={props.clearErrors}
                uploadedFiles={props.uploadedFiles}
                setUploadedFiles={props.setUploadedFiles}
                onDocumentDeleted={props.onDocumentDeleted}
                onAttachmentDeleted={props.onAttachmentDeleted}
                fileInputRefs={props.fileInputRefs}
                caseId={props.caseId}
                caseSystemId={props.caseSystemId}
              />

              {fieldError && (
                <ExtraSmallText
                  className="form-field-error-message mt-2"
                  variant="error"
                >
                  {String(fieldError.message) || `This field is required`}
                </ExtraSmallText>
              )}

              {uniqueErrors[field.id] && !fieldError && (
                <div className="mt-2 text-xs">
                  {renderUniqueError(uniqueErrors[field.id])}
                </div>
              )}
            </div>
          </React.Fragment>
        );
      })}
    </div>
  );
};
