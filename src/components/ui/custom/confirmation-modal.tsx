import React from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import CancelButton from "./cancel-button";
import { CheckCircle, Loader2 } from "lucide-react";

interface ConfirmationModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: React.ReactNode;
  onConfirm: () => void;
  onCancel: () => void;
  isConfirming: boolean;
  confirmText?: string;
  cancelText?: string;
  confirmButtonClass?: string;
  confirmIcon?: React.ReactNode;
}

const ConfirmationModal: React.FC<ConfirmationModalProps> = ({
  open,
  onOpenChange,
  title,
  description,
  onConfirm,
  onCancel,
  isConfirming,
  confirmText = "Confirm",
  cancelText = "Cancel",
  confirmButtonClass = "bg-destructive hover:bg-destructive/90 text-destructive-foreground",
  confirmIcon,
}) => {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="max-w-md">
        <AlertDialogHeader>
          <AlertDialogTitle className="font-normal break-words">
            {title}
          </AlertDialogTitle>
          <AlertDialogDescription className="text-muted break-words overflow-wrap-anywhere">
            {description}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <CancelButton onClick={onCancel} disabled={isConfirming}>
            {cancelText}
          </CancelButton>
          <AlertDialogAction
            onClick={onConfirm}
            disabled={isConfirming}
            className={confirmButtonClass}
          >
            {isConfirming && <Loader2 className="h-4 w-4 animate-spin" />}
            {!isConfirming && (confirmIcon || <CheckCircle />)}{" "}
            {isConfirming ? "Please wait..." : confirmText}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default ConfirmationModal;
