import React, { useState, useEffect, useRef, useCallback } from "react";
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
import { validateFiles } from "@/features/case-management/utils/documents.utils";
import SubmitButton from "@/components/ui/custom/submit-button";
import { ExtraSmallText, SmallText } from "./typography";
import FilePreviewModal from "@/features/case-management/view-case/components/FilePreviewModal";
import DeleteButton from "./delete-button";
import ViewButton from "./view-button";
import CancelButton from "./cancel-button";
import { toastApi } from "@/components/toast/ToastProvider";
import { getDocumentDisplayFileName } from "@/utils/shared.utils";

interface DocumentUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUpload: (files: File[]) => Promise<void> | void;
  title?: string;
  description?: string;
  maxSizeMb?: number;
  maxFiles?: number;
  acceptedFileTypes?: string;
  multiple?: boolean;
  onDownloadTemplate?: () => void;
}

const DocumentUploadModal: React.FC<DocumentUploadModalProps> = ({
  isOpen,
  onClose,
  onUpload,
  title = "Upload Files",
  description,
  maxSizeMb = 10,
  maxFiles = 10,
  acceptedFileTypes = ".txt,.csv,.png,.jpeg,.jpg,.svg,.pdf,.doc,.docx,.xls,.xlsx,.eml,.msg,.zip",
  multiple = true,
  onDownloadTemplate,
}) => {
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const MAX_FILE_SIZE_BYTES = maxSizeMb * 1024 * 1024;
  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);
  const [fileToPreview, setFileToPreview] = useState<File | null>(null);
  useEffect(() => {
    if (!isOpen) {
      setSelectedFiles([]);
      setIsUploading(false);
      setIsDragging(false);
    }
  }, [isOpen]);

  const handleFileValidation = useCallback(
    (files: File[]) => {
      const newFiles: File[] = [];
      const validationErrors: string[] = [];

      const totalFiles = selectedFiles.length + files.length;
      if (totalFiles > maxFiles) {
        validationErrors.push(
          `You can only upload a maximum of ${maxFiles} files.`
        );
        return;
      }

      const typeValidatedFiles = validateFiles(files);

      typeValidatedFiles.forEach((file) => {
        if (file.size > MAX_FILE_SIZE_BYTES) {
          validationErrors.push(
            `${file.name} exceeds the ${maxSizeMb} MB limit.`
          );
        } else {
          newFiles.push(file);
        }
      });

      if (validationErrors.length > 0) {
        toastApi.error(validationErrors.join("\n"));
      }

      if (newFiles.length > 0) {
        setSelectedFiles((prevFiles) => [...prevFiles, ...newFiles]);
      }
    },
    [MAX_FILE_SIZE_BYTES, maxFiles, selectedFiles.length]
  );

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const files = Array.from(e.dataTransfer.files);
    handleFileValidation(files);
  };

  const handleDragEvents = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragover") {
      setIsDragging(true);
    } else if (e.type === "dragleave") {
      setIsDragging(false);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    handleFileValidation(files);
    e.target.value = "";
  };

  const handleRemoveFile = (fileName: string) => {
    setSelectedFiles((prevFiles) =>
      prevFiles.filter((file) => file.name !== fileName)
    );
  };

  const handleUpload = async () => {
    if (selectedFiles.length === 0) {
      toastApi.error("Please select at least one file to upload.");
      return;
    }
    setIsUploading(true);
    try {
      await onUpload(selectedFiles);
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "An unknown error occurred.";
      toastApi.error(`Upload failed: ${errorMessage}`);
    } finally {
      setIsUploading(false);
    }
  };
  const handlePreviewFile = (file: File) => {
    setFileToPreview(file);
    setIsPreviewModalOpen(true);
  };
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description && <DialogDescription>{description}</DialogDescription>}
        </DialogHeader>

        <div className="px-4 space-y-4">
          <div
            onClick={() => !isUploading && fileInputRef.current?.click()}
            onDragOver={handleDragEvents}
            onDragLeave={handleDragEvents}
            onDrop={handleDrop}
            className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors duration-200 ${
              isUploading ? "cursor-not-allowed bg-muted/50" : "cursor-pointer"
            } ${
              isDragging
                ? "bg-muted border-primary"
                : "bg-transparent border-border hover:border-primary/50"
            }`}
          >
            <UploadCloud
              className="mx-auto mb-2 text-muted-foreground"
              size={32}
            />
            <SmallText variant="muted">
              Drag & drop files here, or{" "}
              <span className="font-semibold text-primary">browse</span>
            </SmallText>
            <ExtraSmallText className="mt-1" variant="muted">
              Maximum file size: {maxSizeMb} MB.
            </ExtraSmallText>
            {onDownloadTemplate && (
              <SmallText className="mt-4" variant="muted">
                Don't have the correct format?{" "}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDownloadTemplate();
                  }}
                  className="font-semibold text-primary"
                >
                  Download Template
                </button>
              </SmallText>
            )}
            <input
              ref={fileInputRef}
              type="file"
              onChange={handleFileInput}
              className="hidden"
              multiple={multiple}
              accept={acceptedFileTypes}
              disabled={isUploading}
            />
          </div>

          {selectedFiles.length > 0 && (
            <div className="border rounded-md p-3 max-h-48 overflow-y-auto space-y-2">
              <SmallText>
                Selected files ({selectedFiles.length}/{maxFiles})
              </SmallText>
              <ul className="space-y-1">
                {selectedFiles.map((file, index) => (
                  <li
                    key={`${file.name}-${index}`}
                    className="flex items-center justify-between text-sm text-foreground py-1 gap-2"
                  >
                    <div className="flex items-center min-w-0 flex-1">
                      <FileText
                        size={16}
                        className="mr-2 text-muted-foreground flex-shrink-0"
                      />
                      <span
                        className="truncate max-w-[200px] sm:max-w-[300px] md:max-w-[300px]"
                        title={file.name}
                      >
                        {getDocumentDisplayFileName(file.name, 50)}
                      </span>
                    </div>
                    <div className="flex gap-2 items-center flex-shrink-0">
                      <ViewButton
                        onClick={() => handlePreviewFile(file)}
                        size="xs"
                        disabled={isUploading}
                      />
                      <DeleteButton
                        onClick={() => handleRemoveFile(file.name)}
                        variant="remove"
                        size="xs"
                        disabled={isUploading}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <DialogFooter>
          <DialogClose asChild>
            <CancelButton disabled={isUploading}>Cancel</CancelButton>
          </DialogClose>
          <SubmitButton
            type="button"
            onClick={handleUpload}
            disabled={selectedFiles.length === 0 || isUploading}
            isSubmitting={isUploading}
          >
            Upload
          </SubmitButton>
        </DialogFooter>
      </DialogContent>
      <FilePreviewModal
        isOpen={isPreviewModalOpen}
        onClose={() => setIsPreviewModalOpen(false)}
        file={fileToPreview}
      />
    </Dialog>
  );
};

export default DocumentUploadModal;
