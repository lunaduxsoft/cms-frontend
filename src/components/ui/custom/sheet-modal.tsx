import React, { useState, useEffect } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MdKeyboardBackspace } from "react-icons/md";
import CancelButton from "./cancel-button";
import SubmitButton from "./submit-button";
interface SheetModalProps {
  title: string;
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
  hideFooter?: boolean;
  cancelText?: string;
  onCancel?: () => void;
  nextText?: string;
  onNext?: () => void;
  prevText?: string;
  onPrev?: () => void;
  isNextLoading?: boolean;
  isNextDisabled?: boolean;
  maxWidth?: string;
  onSave?: () => void;
  isSaving?: boolean;
  saveText?: string;
  isSaveDisabled?: boolean;
  childClassName?: string;
}

const SheetModal: React.FC<SheetModalProps> = ({
  title,
  isOpen,
  onClose,
  children,
  hideFooter = false,
  cancelText = "Cancel",
  onCancel,
  nextText = "Next",
  onNext,
  prevText,
  onPrev,
  isNextLoading = false,
  isNextDisabled = false,
  maxWidth = "max-w-md",
  onSave,
  isSaving = false,
  saveText = "Submit",
  isSaveDisabled = false,
  childClassName,
}) => {
  const [isClosing, setIsClosing] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setIsClosing(false);
    }
  }, [isOpen]);

  if (!isOpen) {
    return null;
  }

  const handleClose = () => {
    setIsClosing(true);
    setTimeout(() => {
      onClose();
    }, 500);
  };

  const handleContentClick = (e: React.MouseEvent) => {
    e.stopPropagation();
  };

  return (
    <div
      onClick={handleClose}
      className={`fixed inset-0 bg-black/50 flex justify-end z-50 transition-opacity duration-500 ${
        isClosing ? "opacity-0" : "opacity-100"
      }`}
    >
      <div
        className={`w-full ${maxWidth} h-full bg-white shadow-lg relative flex flex-col transition-transform duration-500 ease-in-out ${
          isClosing
            ? "transform translate-x-full"
            : "transform translate-x-0 animate-in slide-in-from-right duration-500"
        }`}
        onClick={handleContentClick}
        role="dialog"
        aria-modal="true"
        aria-labelledby="sheet-modal-title"
      >
        <div className="flex justify-between items-center border-b p-6 py-3  bg-primary/10 shrink-0">
          <h2 id="sheet-modal-title" className="text-lg">
            {title}
          </h2>
          <button
            type="button"
            onClick={handleClose}
            className="bg-white text-gray-500 hover:text-gray-800 p-1 rounded-full hover:bg-black/10 cursor-pointer"
            aria-label="Close modal"
          >
            <X size={20} />
          </button>
        </div>
        <div className={`flex-1 overflow-hidden ${childClassName}`}>
          {children}
        </div>
        {!hideFooter && (
          <div className="flex justify-end gap-3 px-6 py-3 border-t bg-[#f6f8fa] shrink-0">
            {cancelText !== "" && (
              <CancelButton
                onClick={onCancel || handleClose}
                disabled={isSaving}
              >
                {cancelText}
              </CancelButton>
            )}
            {prevText && onPrev && (
              <Button
                type="button"
                variant="outline"
                className="cursor-pointer border-gray-200 text-gray-600 hover:bg-gray-50 flex items-center gap-2"
                onClick={onPrev}
              >
                <MdKeyboardBackspace size={18} /> {prevText}
              </Button>
            )}
            {onSave ? (
              <SubmitButton
                onClick={onSave}
                disabled={isSaving || isSaveDisabled}
              >
                {isSaving ? "Please Wait..." : saveText}
              </SubmitButton>
            ) : (
              <SubmitButton
                onClick={onNext}
                disabled={isNextLoading || isNextDisabled}
              >
                {isNextLoading ? "Please Wait..." : nextText}
              </SubmitButton>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default SheetModal;
