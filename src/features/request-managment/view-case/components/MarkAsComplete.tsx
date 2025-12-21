import React, { useState, useCallback, useMemo, useEffect } from "react";
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { toastApi } from "@/components/toast/ToastProvider";
import CancelButton from "@/components/ui/custom/cancel-button";
import SubmitButton from "@/components/ui/custom/submit-button";
import { useMarkAsCompleteMutation } from "@/store/request-management/requestManagementApiSlice";
import SearchSelect, { Option } from "@/components/ui/custom/search-select";
import { iconMap } from "@/utils/icon-map";
import { cn } from "@/lib/utils";

interface MarkAsCompletedActionProps {
  requestId: string;
}

const COMPLETION_OPTIONS: Option[] = [
  { id: "COMPLETED_NOT_MANUFACTURE", name: "Completed - Not Manufacture" },
  { id: "COMPLETED", name: "Completed" },
];

const MarkAsCompletedAction: React.FC<MarkAsCompletedActionProps> = ({
  requestId,
}) => {
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);

  const [markAsComplete, { isLoading }] = useMarkAsCompleteMutation();

  const isCompleted = status === "COMPLETED";
  const isSubmitDisabled = !status || isLoading;

  const resetState = useCallback(() => {
    setOpen(false);
    setStatus("");
    setImageFile(null);
  }, []);

  useEffect(() => {
    if (!isCompleted && imageFile) {
      setImageFile(null);
    }
  }, [isCompleted, imageFile]);

  const handleFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      if (!file.type.startsWith("image/")) {
        toastApi.error("Only image files are allowed.");
        e.target.value = "";
        return;
      }
      setImageFile(file);
    },
    []
  );

  const handleSubmit = useCallback(async () => {
    if (!status) {
      toastApi.error("Please select a completion type.");
      return;
    }

    try {
      const formData = new FormData();
      formData.append("request_id", requestId);
      formData.append("status", status);
      if (imageFile) formData.append("attachments", imageFile);

      const response = await markAsComplete(formData).unwrap();

      if (response?.success || response?.statusCode === 200) {
        toastApi.success("Marked as completed successfully.");
        resetState();
      } else {
        toastApi.error(response?.message || "Failed to mark as completed.");
      }
    } catch (err: any) {
      const message =
        err?.data?.message ||
        err?.message ||
        "An unexpected error occurred while marking as completed.";
      toastApi.error(message);
    }
  }, [status, imageFile, markAsComplete, requestId, resetState]);

  const actionLabel = useMemo(
    () => (isLoading ? "Submitting..." : "Submit"),
    [isLoading]
  );

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          disabled={isLoading}
          className="flex items-center gap-1"
        >
          <iconMap.Check className="w-4 h-4" />
          Mark as Completed
        </Button>
      </PopoverTrigger>

      <PopoverContent
        align="end"
        className={cn("w-96 p-6 space-y-5", isLoading && "opacity-70")}
      >
        <div>
          <Label className="mb-1 block">Completion Type</Label>
          <SearchSelect
            value={status}
            onValueChange={(val) =>
              setStatus(Array.isArray(val) ? val[0] : val)
            }
            placeholder="Select Completion Type"
            options={COMPLETION_OPTIONS}
            search
            disabled={isLoading}
          />
        </div>

        {isCompleted && (
          <div>
            <Label className="mb-1 block">Upload Image</Label>
            <div className="border rounded-lg p-1">
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleFileChange}
                className="w-full text-sm text-gray-500 file:mr-2 file:py-2 file:px-4 file:text-xs file:rounded-md file:border-0 file:text-sm file:bg-primary file:text-white hover:file:bg-primary/90"
                disabled={isLoading}
              />
            </div>
          </div>
        )}

        <div className="flex justify-end gap-2 pt-3">
          <CancelButton
            variant="outline"
            size="sm"
            onClick={resetState}
            disabled={isLoading}
          >
            Cancel
          </CancelButton>
          <SubmitButton
            size="sm"
            disabled={isSubmitDisabled}
            onClick={handleSubmit}
          >
            {actionLabel}
          </SubmitButton>
        </div>
      </PopoverContent>
    </Popover>
  );
};

export default MarkAsCompletedAction;
