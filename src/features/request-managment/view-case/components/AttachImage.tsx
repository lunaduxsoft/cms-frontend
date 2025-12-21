import React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { SmallText } from "@/components/ui/custom/typography";
import CancelButton from "@/components/ui/custom/cancel-button";
import SubmitButton from "@/components/ui/custom/submit-button";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { getDocumentDisplayFileName } from "@/utils/shared.utils";

interface AttachImageModalProps {
  isOpen: boolean;
  files: File[];
  previewUrls: string[];
  activeIndex: number;
  onClose: () => void;
  onUpload: () => void;
  setActiveIndex: (i: number) => void;
}

const AttachImageModal: React.FC<AttachImageModalProps> = ({
  isOpen,
  files,
  previewUrls,
  activeIndex,
  onClose,
  onUpload,
  setActiveIndex,
}) => {
  const hasMultiple = previewUrls.length > 1;

  const handlePrev = () => {
    if (activeIndex > 0) setActiveIndex(activeIndex - 1);
  };

  const handleNext = () => {
    if (activeIndex < previewUrls.length - 1) setActiveIndex(activeIndex + 1);
  };

  const currentFile = files[activeIndex];
  const currentUrl = previewUrls[activeIndex];

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[550px] p-0 rounded-lg">
        <DialogHeader className="px-6 py-4 flex flex-row justify-between items-center">
          <DialogTitle>Attach Images</DialogTitle>
        </DialogHeader>

        <div className="p-6 pt-2">
          {/* Preview section */}
          <div className="relative w-full aspect-video bg-gray-100 rounded-md flex items-center justify-center overflow-hidden">
            {currentUrl ? (
              <img
                src={currentUrl}
                alt={currentFile?.name || "Selected preview"}
                className="w-full h-full object-contain"
              />
            ) : (
              <SmallText variant="muted">No image selected.</SmallText>
            )}

            {hasMultiple && activeIndex > 0 && (
              <button
                onClick={handlePrev}
                className="absolute left-2 top-1/2 -translate-y-1/2 h-8 w-8 rounded-full bg-black/40 text-white flex justify-center items-center"
              >
                <ChevronLeft size={16} />
              </button>
            )}
            {hasMultiple && activeIndex < previewUrls.length - 1 && (
              <button
                onClick={handleNext}
                className="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8 rounded-full bg-black/40 text-white flex justify-center items-center"
              >
                <ChevronRight size={16} />
              </button>
            )}
          </div>

          {/* Pagination + filename */}
          {hasMultiple && (
            <div className="text-center mt-4">
              <SmallText>
                Image {activeIndex + 1} of {previewUrls.length}
              </SmallText>
            </div>
          )}

          {currentFile?.name && (
            <SmallText className="text-center mt-1 text-muted-foreground">
              {getDocumentDisplayFileName(currentFile.name, 40)}
            </SmallText>
          )}
        </div>

        <DialogFooter className="px-6 pt-4 sm:justify-end">
          <CancelButton variant="outline" onClick={onClose}>
            Cancel
          </CancelButton>

          <SubmitButton onClick={onUpload} disabled={files.length === 0}>
            Upload {files.length > 1 ? `(${files.length})` : ""}
          </SubmitButton>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default AttachImageModal;
