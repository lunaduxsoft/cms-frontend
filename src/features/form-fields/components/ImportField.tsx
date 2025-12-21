import React, { useState, useEffect } from "react";
import { UploadCloud, FileText } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogClose,
} from "@/components/ui/dialog";
import { postFormDataRequest } from "@/utils/api-functions";
import { validateFiles } from "@/features/case-management/utils/documents.utils";
import SubmitButton from "@/components/ui/custom/submit-button";
import CancelButton from "@/components/ui/custom/cancel-button";
import DeleteButton from "@/components/ui/custom/delete-button";
import { toastApi } from "@/components/toast/ToastProvider";

type ImportType = "formFields" | "dropdownOptions";

interface ImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  formId?: string;
  onImportSuccess?: () => void;
  importType: ImportType;
}

const ImportModal: React.FC<ImportModalProps> = ({
  isOpen,
  onClose,
  formId,
  onImportSuccess,
  importType,
}) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const importConfig = {
    formFields: {
      title: "Import Form Fields",
      endpoint: `/forms/formfields/bulk-upload/${formId}`,
      templateUrl: "/templates/fields_import_template.xlsx",
    },
    dropdownOptions: {
      title: "Import Dropdown Options",
      endpoint: `/field/bulk-upload/dropdown-options`,
      templateUrl: "/templates/dropdown_options_import_template.xlsx",
    },
  };

  const currentConfig = importConfig[importType];

  useEffect(() => {
    if (!isOpen) {
      setSelectedFile(null);
      setIsUploading(false);
      setIsDragging(false);
    }
  }, [isOpen]);

  const handleFileSelection = (files: File[]) => {
    if (files.length > 0) {
      const validFiles = validateFiles([files[0]]);
      if (validFiles.length > 0) {
        setSelectedFile(validFiles[0]);
      }
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (selectedFile || isUploading) return;
    handleFileSelection(Array.from(e.dataTransfer.files));
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    handleFileSelection(Array.from(e.target.files || []));
    e.target.value = "";
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      toastApi.error("Please select a file to upload.");
      return;
    }
    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", selectedFile);

      const result = await postFormDataRequest(
        currentConfig.endpoint,
        formData
      );

      if (result.success) {
        toastApi.success("File uploaded successfully.");
        onImportSuccess?.();
      } else {
        toastApi.error(
          result.error || "Upload failed. Please check the file and try again."
        );
      }
    } catch (error) {
      toastApi.error("An unexpected error occurred. Please try again.");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{currentConfig.title}</DialogTitle>
          <DialogDescription>Accepted file types: .xlsx</DialogDescription>
        </DialogHeader>

        <div className="py-4">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              if (!selectedFile) setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors duration-200
              ${
                isDragging && !selectedFile
                  ? "bg-muted border-primary"
                  : "bg-transparent border-border"
              }
              ${
                selectedFile || isUploading
                  ? "cursor-not-allowed bg-muted opacity-60"
                  : "cursor-pointer"
              }
            `}
          >
            <UploadCloud
              className="mx-auto mb-2 text-muted-foreground"
              size={32}
            />
            <p className="text-sm text-muted-foreground">
              Drag & drop file here, or{" "}
              <label
                htmlFor="file-upload"
                className={`font-medium underline hover:no-underline focus:outline-none 
                  ${
                    selectedFile || isUploading
                      ? "text-muted-foreground cursor-not-allowed"
                      : "text-primary cursor-pointer"
                  }`}
              >
                browse
              </label>
            </p>
            <p className="text-xs text-muted-foreground mt-2">
              Need the correct format?{" "}
              <a
                href={currentConfig.templateUrl}
                download
                className="text-primary font-medium underline hover:no-underline"
                onClick={(e) => e.stopPropagation()}
              >
                Download the template
              </a>
            </p>
            <input
              id="file-upload"
              type="file"
              onChange={handleFileInput}
              className="hidden"
              disabled={isUploading || Boolean(selectedFile)}
              accept=".xlsx"
            />
          </div>

          {selectedFile && (
            <div className="mt-4 border rounded-md p-3">
              <div className="flex items-center justify-between text-sm text-foreground">
                <div className="flex items-center truncate">
                  <FileText
                    size={16}
                    className="mr-2 text-muted-foreground flex-shrink-0"
                  />
                  <span className="truncate" title={selectedFile.name}>
                    {selectedFile.name}
                  </span>
                </div>
                <DeleteButton
                  onClick={() => setSelectedFile(null)}
                  variant="remove"
                  size="xs"
                  disabled={isUploading}
                />
              </div>
            </div>
          )}
        </div>

        <DialogFooter>
          <DialogClose asChild>
            <CancelButton disabled={isUploading}>Cancel</CancelButton>
          </DialogClose>
          <SubmitButton
            onClick={handleUpload}
            isSubmitting={isUploading}
            disabled={!selectedFile || isUploading}
          >
            Upload
          </SubmitButton>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ImportModal;
