import React, { useState, useEffect } from "react";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { TatApprovalStatus } from "@/data/enums/case-management.enums";
import SubmitButton from "@/components/ui/custom/submit-button";
import CancelButton from "@/components/ui/custom/cancel-button";
import { toastApi } from "@/components/toast/ToastProvider";

interface RemarkModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (remark: string) => Promise<void>;
  actionType: TatApprovalStatus | null;
}

const RemarkModal: React.FC<RemarkModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  actionType,
}) => {
  const [remark, setRemark] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setRemark("");
      setIsSubmitting(false);
    }
  }, [isOpen]);

  const handleSubmit = async () => {
    if (!remark.trim()) {
      toastApi.error("Remark is required.");
      return;
    }
    setIsSubmitting(true);
    try {
      await onSubmit(remark.trim());
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!actionType) return null;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>
            {actionType.charAt(0) + actionType.slice(1).toLowerCase()}
          </DialogTitle>
        </DialogHeader>

        <div className="px-4 pb-4">
          <div className="space-y-1">
            <Label htmlFor="remark">
              Remark <span className="text-red-500">*</span>
            </Label>
            <Textarea
              id="remark"
              value={remark}
              onChange={(e) => setRemark(e.target.value)}
              placeholder={`Enter reason for ${actionType.toLowerCase()}...`}
              rows={4}
            />
          </div>
        </div>

        <DialogFooter className="flex justify-end">
          <CancelButton variant="outline" onClick={onClose}>
            Cancel
          </CancelButton>
          <SubmitButton
            onClick={handleSubmit}
            disabled={!remark.trim() || isSubmitting}
          >
            {isSubmitting ? "Submitting..." : "Submit"}
          </SubmitButton>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default RemarkModal;
