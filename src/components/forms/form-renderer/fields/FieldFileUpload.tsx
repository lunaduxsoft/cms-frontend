import React, { memo } from "react";
import { Controller } from "react-hook-form";
import { ParsedFieldDF } from "../core/useFormEngine";
import { ExtraSmallText } from "@/components/ui/custom/typography";
import DownloadButton from "@/components/ui/custom/download-button";
import DeleteButton from "@/components/ui/custom/delete-button";
import { handleDocumentDownload } from "@/features/case-management/utils/view-case.utils";
import { handleFormDocumentDelete } from "@/utils/forms.utils";

interface Props {
  field: ParsedFieldDF;
  control: any;
  viewMode?: boolean;
  setUploadedFiles?: React.Dispatch<
    React.SetStateAction<Record<string, File[]>>
  >;
  fileInputRefs?: React.MutableRefObject<
    Record<string, HTMLInputElement | null>
  >;
  onDocumentDeleted?: () => void;
  onAttachmentDeleted?: (fieldId: string, attachmentId: string) => void;
}

const FieldFileUpload: React.FC<Props> = ({
  field,
  control,
  viewMode,
  setUploadedFiles,
  fileInputRefs,
  onDocumentDeleted,
  onAttachmentDeleted,
}) => {
  const fieldName = `fields.${field.id}`;
  const defaultValue = field.attachments || [];

  if (viewMode) {
    return (
      <div className="space-y-2">
        {Array.isArray(field.attachments) && field.attachments.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {field.attachments.map((file: any) => (
              <div
                key={file.id}
                className="flex items-center justify-between px-2 py-1 gap-4 border rounded-md bg-gray-50 text-muted-foreground"
              >
                <div className="flex-1 truncate">
                  <ExtraSmallText className="truncate">
                    {file.filename}
                  </ExtraSmallText>
                </div>
                <div className="flex gap-1 items-center">
                  <DownloadButton
                    size="xs"
                    onClick={() =>
                      handleDocumentDownload(
                        file.key,
                        file.filename,
                        file.mimetype
                      )
                    }
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <Controller
      name={fieldName}
      control={control}
      defaultValue={defaultValue}
      rules={field.rules}
      render={({ field: { onChange } }) => (
        <div className="space-y-2">
          <div className="border rounded-lg p-1 transition-colors">
            <input
              type="file"
              multiple
              disabled={field.rules?.disabled || field.disabled}
              ref={(el) => {
                if (el && fileInputRefs?.current) {
                  fileInputRefs.current[field.id] = el;
                }
              }}
              className="w-full text-sm text-gray-500 file:mr-2 file:py-2 file:px-4 file:text-xs file:rounded-md file:border-0 file:text-sm file:bg-primary file:text-white hover:file:bg-primary/90"
              onChange={async (e) => {
                const files = Array.from(e.target.files || []);

                setUploadedFiles?.((prev) => ({
                  ...prev,
                  [field.id]: files,
                }));

                const updated = [
                  ...(field.attachments || []),
                  ...files.map((f) => ({
                    filename: f.name,
                  })),
                ];
                onChange(updated);
              }}
            />

            {Array.isArray(field.attachments) &&
              field.attachments.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-2">
                  {field.attachments.map((file: any) => (
                    <div
                      key={file.id}
                      className="flex items-center justify-between px-2 py-1 gap-4 border rounded-md bg-gray-50 text-muted-foreground"
                    >
                      <div className="flex-1 truncate">
                        <ExtraSmallText className="truncate">
                          {file.filename}
                        </ExtraSmallText>
                      </div>
                      <div className="flex gap-1 items-center">
                        <DownloadButton
                          size="xs"
                          onClick={() =>
                            handleDocumentDownload(
                              file.key,
                              file.filename,
                              file.mimetype
                            )
                          }
                        />
                        <DeleteButton
                          size="xs"
                          onClick={async () => {
                            const resp = await handleFormDocumentDelete(
                              file.id
                            );
                            if (resp?.success) {
                              onAttachmentDeleted?.(field.id, file.id);
                              onDocumentDeleted?.();
                            }
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
          </div>
        </div>
      )}
    />
  );
};

export default memo(FieldFileUpload);
