import React, { useState, useEffect } from "react";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { TatApprovalStatus } from "@/data/enums/case-management.enums";
import SubmitButton from "@/components/ui/custom/submit-button";
import CancelButton from "@/components/ui/custom/cancel-button";
import { toastApi } from "@/components/toast/ToastProvider";

interface RemarkPopoverProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (remark: string) => Promise<void>;
  actionType: TatApprovalStatus | null;
  trigger: React.ReactNode; // Pass the button as trigger
}

const RemarkPopover: React.FC<RemarkPopoverProps> = ({
  isOpen,
  onClose,
  onSubmit,
  actionType,
  trigger,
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
    <Popover open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <PopoverTrigger asChild>{trigger}</PopoverTrigger>
      <PopoverContent
        side="bottom"
        align="start"
        className="w-80 p-4 shadow-lg border rounded-lg bg-white"
      >
        <div className="space-y-3">
          <h4 className="font-medium text-gray-800">
            {actionType.charAt(0) + actionType.slice(1).toLowerCase()}
          </h4>

          <div className="space-y-1">
            <Label htmlFor="remark">
              Remark <span className="text-red-500">*</span>
            </Label>
            <Textarea
              id="remark"
              value={remark}
              onChange={(e) => setRemark(e.target.value)}
              placeholder={`Enter reason for ${actionType.toLowerCase()}...`}
              rows={3}
              autoFocus
            />
          </div>

          <div className="flex justify-end space-x-2 pt-1">
            <CancelButton variant="outline" onClick={onClose}>
              Cancel
            </CancelButton>
            <SubmitButton
              onClick={handleSubmit}
              disabled={!remark.trim() || isSubmitting}
            >
              {isSubmitting ? "Submitting..." : "Submit"}
            </SubmitButton>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
};

export default RemarkPopover;
