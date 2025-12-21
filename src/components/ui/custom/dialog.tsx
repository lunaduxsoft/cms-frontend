import React, { useEffect } from "react";
import { XIcon } from "lucide-react";
import SubmitButton from "@/components/ui/custom/submit-button";
import CancelButton from "@/components/ui/custom/cancel-button";
import { H4 } from "./typography";

interface DialogModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  onSave?: () => void;
  isSaveDisabled?: boolean;
  hideFooter?: boolean;
  saveText?: string;
  cancelText?: string;
  className?: string;
  childClassName?: string;
}

const DialogModal: React.FC<DialogModalProps> = ({
  isOpen,
  onClose,
  title,
  children,
  onSave,
  isSaveDisabled = false,
  hideFooter = false,
  saveText = "Save",
  cancelText = "Cancel",
  className = "max-w-2xl",
  childClassName = "",
}) => {
  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    if (isOpen) {
      document.addEventListener("keydown", handleEscape);
    }
    return () => {
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 bg-opacity-50 transition-opacity"
      onClick={onClose}
    >
      <div
        className={`relative flex w-full flex-col overflow-hidden rounded-lg bg-white shadow-xl transition-all ${className}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b p-4">
          <H4 className="leading-none">{title}</H4>
          <button
            onClick={onClose}
            className="cursor-pointer ring-offset-background focus:ring-ring data-[state=open]:bg-accent data-[state=open]:text-muted-foreground absolute top-4 right-4 rounded-xs opacity-70 transition-opacity hover:opacity-100 focus:ring-2 focus:ring-offset-2 focus:outline-hidden disabled:pointer-events-none [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4"
            aria-label="Close modal"
          >
            <XIcon />
          </button>
        </div>

        <div className={`flex-grow overflow-y-auto ${childClassName}`}>
          {children}
        </div>

        {!hideFooter && (
          <div className="flex justify-end gap-2 border-t border-gray-200 bg-gray-50 p-4">
            <CancelButton variant="outline" onClick={onClose}>
              {cancelText}
            </CancelButton>
            {onSave && (
              <SubmitButton onClick={onSave} disabled={isSaveDisabled}>
                {saveText}
              </SubmitButton>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default DialogModal;
