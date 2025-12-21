import React from "react";
import {
  Control,
  FieldErrors,
  UseFormGetValues,
  UseFormRegister,
  UseFormSetValue,
} from "react-hook-form";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { Label } from "@/components/ui/label";
import { ExtraSmallText } from "@/components/ui/custom/typography";
import DownloadButton from "@/components/ui/custom/download-button";
import { handleDocumentDownload } from "@/features/case-management/utils/view-case.utils";
import { SubFormFieldRenderer } from "./SubFormFieldRenderer";
import { FieldDF } from "@/data/interfaces/shared.interface";
import { getColSpanClass } from "@/utils/shared.utils";
import { FieldMasterType } from "@/data/enums/shared.enums";

interface QuickViewFieldsRendererProps {
  fields: FieldDF[];
  register: UseFormRegister<any>;
  control: Control<any>;
  errors: FieldErrors<{ fields: Record<string, any> }>;
  getValues: UseFormGetValues<any>;
  setValue: UseFormSetValue<any>;
  watchedValues?: any;
  uploadedFiles?: Record<string, File[]>;
  setUploadedFiles?: any;
  fileInputRefs?: any;
  caseId?: string;
  viewMode?: boolean;
}

export const QuickViewFieldsRenderer: React.FC<
  QuickViewFieldsRendererProps
> = ({ fields, getValues }) => {
  const getDisplayValue = (field: FieldDF, value: any) => {
    if (value === null || value === undefined || value === "") return "-";

    if (String(field.type).toUpperCase() === FieldMasterType.DATE) {
      try {
        const date = new Date(value);
        if (!isNaN(date.getTime())) {
          return format(date, "PPP");
        }
      } catch (e) {
        return value;
      }
    }

    if (
      ["select", "radio", "DROPDOWN SINGLE", "multiselect"].includes(
        String(field.type).toLowerCase()
      ) ||
      (field.options && field.options.length > 0)
    ) {
      if (Array.isArray(value)) {
        return value
          .map((val) => {
            const option = field.options?.find(
              (opt) => opt.id === val || opt.value === val
            );
            return option?.name || option?.label || val;
          })
          .join(", ");
      }

      const option = field.options?.find(
        (opt) =>
          opt.id === value ||
          opt.value === value ||
          String(opt.id) === String(value)
      );
      return option?.name || option?.label || value;
    }

    if (field.type === "checkbox") {
      return value ? "Yes" : "No";
    }

    return value;
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-2 no-scrollbar p-1">
      {fields.map((field, index) => {
        if (field?.type === "subForm") {
          return (
            <SubFormFieldRenderer
              key={field.id || index}
              field={field}
              viewMode={true}
              canWrite={false}
            />
          );
        }

        if (field.type === "section") {
          return (
            <div
              key={field.id || index}
              className={cn(
                "w-full border-b pb-2 mb-2 text-primary",
                getColSpanClass(field.gridCols || 4)
              )}
            >
              {field.name || field.label}
            </div>
          );
        }

        const fieldName = `fields.${field.id}`;

        const submittedVal = (field as any).submittedValue;
        const formVal = getValues(fieldName);

        const currentValue =
          submittedVal !== undefined &&
          submittedVal !== null &&
          submittedVal !== ""
            ? submittedVal
            : formVal !== undefined && formVal !== null && formVal !== ""
            ? formVal
            : field.defaultValue;

        if (field.type === FieldMasterType.FILE_UPLOAD) {
          const attachments = currentValue || field.attachments || [];
          return (
            <div
              key={field.id || index}
              className={cn(
                "flex flex-col gap-1.5",
                getColSpanClass(field.gridCols)
              )}
            >
              <Label>{field.name || field.label}</Label>
              <div className="min-h-[24px] flex flex-wrap gap-2">
                {Array.isArray(attachments) && attachments.length > 0 ? (
                  attachments.map((file: any, i: number) => (
                    <div
                      key={i}
                      className="flex items-center gap-2 px-2 py-1 bg-secondary/20 border border-secondary rounded-md"
                    >
                      <ExtraSmallText
                        className="max-w-[150px] truncate"
                        title={file.filename || file.name}
                      >
                        {file.filename || file.name}
                      </ExtraSmallText>
                      {file.key && (
                        <DownloadButton
                          size="xs"
                          className="h-5 w-5"
                          onClick={() =>
                            handleDocumentDownload(
                              file.key,
                              file.filename,
                              file.mimetype
                            )
                          }
                        />
                      )}
                    </div>
                  ))
                ) : (
                  <span className="text-sm font-medium text-gray-400">-</span>
                )}
              </div>
            </div>
          );
        }

        let parsedVR: any = {};
        try {
          parsedVR =
            typeof field.validation_rules === "string"
              ? JSON.parse(field.validation_rules)
              : field.validation_rules || {};
        } catch {
          parsedVR = {};
        }
        const highlight = parsedVR.highlight === true;

        return (
          <div
            key={field.id || index}
            className={cn("flex flex-col", getColSpanClass(field.gridCols))}
          >
            <div className="flex gap-2 flex-wrap">
              <p
                className={cn(
                  "block text-sm break-words select-text cursor-text",
                  highlight && "text-primary"
                )}
              >
                <span className="font-normal text-muted">
                  {field.name || field.label} :
                </span>{" "}
                <span className="text-black font-light break-words">
                  {getDisplayValue(field, currentValue)}
                </span>
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
};
