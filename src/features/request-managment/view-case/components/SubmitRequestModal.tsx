import { toastApi } from "@/components/toast/ToastProvider";
import SheetModal from "@/components/ui/custom/sheet-modal";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea-sanitize";
import { useSubmitRequestMutation } from "@/store/request-management/requestManagementApiSlice";
import { handleError } from "@/utils/shared.utils";
import React, { useMemo, useState } from "react";

interface SubmitRequestModalProps {
  isOpen: boolean;
  onClose: () => void;
  requestData: any;
}

const SubmitRequestModal: React.FC<SubmitRequestModalProps> = ({
  isOpen,
  onClose,
  requestData,
}) => {
  const [remark, setRemark] = useState<string | null>(null);
  const [submitRequest] = useSubmitRequestMutation();

  const requestId = useMemo(() => requestData?.id || "", [requestData]);

  const ctaType = useMemo(() => {
    switch (requestData?.status) {
      case "UNSUBMITTED":
        return "SUBMIT";
      case "AWAITING_APPROVAL":
        return "RECALL";
      default:
        return null;
    }
  }, [requestData?.status]);

  const modalTitle = useMemo(() => {
    switch (ctaType) {
      case "SUBMIT":
        return "Submit Request";
      case "RECALL":
        return "Recall Request";
      default:
        return "Request Action";
    }
  }, [ctaType]);

  const onSubmit = async () => {
    if (!requestId || !ctaType) {
      toastApi.error("Something went wrong. Please try again later.");
      return;
    }

    try {
      const payload = {
        request_id: requestId,
        remark,
        cta_type: ctaType,
      };

      const response = await submitRequest(payload).unwrap();

      if (response.success || response.statusCode === 201) {
        toastApi.success(
          response?.data?.message ||
            (ctaType === "RECALL"
              ? "Request recalled successfully"
              : "Request submitted successfully")
        );
        onClose();
      }
    } catch (error) {
      handleError(error);
    }
  };

  return (
    <SheetModal
      title={modalTitle}
      isOpen={isOpen}
      onClose={onClose}
      onSave={onSubmit}
    >
      <div className="p-6">
        <Label htmlFor="remarks-textarea" className="mb-1 block">
          Remarks <span className="text-red-500">*</span>
        </Label>
        <Textarea
          id="remarks-textarea"
          placeholder="Enter your remarks here..."
          value={remark || ""}
          onChange={(e) => setRemark(e.target.value)}
          className="min-h-[100px]"
        />
      </div>
    </SheetModal>
  );
};

export default SubmitRequestModal;
