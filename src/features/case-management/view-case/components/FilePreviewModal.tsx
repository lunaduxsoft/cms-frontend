import React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { getDocumentDisplayFileName } from "@/utils/shared.utils";
import { SmallText } from "@/components/ui/custom/typography";

interface FilePreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  file: File | null;
}

const FilePreviewModal: React.FC<FilePreviewModalProps> = ({
  isOpen,
  onClose,
  file,
}) => {
  if (!isOpen || !file) return null;

  const fileUrl = URL.createObjectURL(file);
  const fileType = file.type;

  const renderPreview = () => {
    if (fileType.startsWith("image/")) {
      return (
        <img
          src={fileUrl}
          alt="File Preview"
          className="max-w-full max-h-[70vh] object-contain mx-auto"
        />
      );
    }

    if (fileType === "application/pdf") {
      return (
        <iframe
          src={fileUrl}
          className="w-full h-[70vh]"
          title="PDF Preview"
        ></iframe>
      );
    }

    if (
      fileType === "application/msword" ||
      fileType ===
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
      fileType === "application/vnd.ms-excel" ||
      fileType ===
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    ) {
      return (
        <div className="p-4 text-center">
          <p className="mb-4">
            This file type cannot be directly previewed in the browser.
          </p>
          <a
            href={fileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary text-sm"
            download={file.name}
          >
            Click here to open/download the file
          </a>
        </div>
      );
    }

    return (
      <div className="p-4 text-center">
        <SmallText>No preview available for this file type.</SmallText>
        <a
          href={fileUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-primary text-sm"
          download={file.name}
        >
          Click here to download the file
        </a>
      </div>
    );
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle className="font-normal">
            {getDocumentDisplayFileName(file.name, 70)}
          </DialogTitle>
        </DialogHeader>
        <div className="flex-grow overflow-auto p-2 pt-0">
          {renderPreview()}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default FilePreviewModal;
