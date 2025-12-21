import React, { useState, useEffect } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import SheetModal from "@/components/ui/custom/sheet-modal";
import { toastApi } from "@/components/toast/ToastProvider";
import { getRequest, patchRequest } from "@/utils/api-functions";
import { handleError, handleFetchError } from "@/utils/shared.utils";
import { StepThreeGroupItem } from "@/data/interfaces/workflow.interface";
import SetWorkflowGroupConfigSkeleton from "@/components/ui/skeleton/SetWorkflowGroupConfigSkeleton";

interface SetConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
  group: StepThreeGroupItem | null;
}

const SetConfigModal: React.FC<SetConfigModalProps> = ({
  isOpen,
  onClose,
  group,
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [config, setConfig] = useState({
    allow_parallel_case_access: false,
    assign_to_group_bucket: false,
  });

  // ✅ Fetch existing configuration
  const fetchConfig = async () => {
    if (!group) return;
    setIsLoading(true);
    try {
      const res = await getRequest(`/workflow/group-level/config/${group.id}`);
      if (res.success && res.data?.data) {
        const data = res.data.data;
        setConfig({
          allow_parallel_case_access: Boolean(data.allow_parallel_case_access),
          assign_to_group_bucket: Boolean(data.assign_to_group_bucket),
        });
      }
    } catch (error) {
      handleFetchError(error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen && group) fetchConfig();
  }, [isOpen, group]);

  // ✅ Handle checkbox changes
  const handleCheckboxChange = (key: keyof typeof config, checked: boolean) => {
    setConfig((prev) => ({ ...prev, [key]: checked }));
  };

  // ✅ Save configuration
  const handleSave = async () => {
    if (!group) return;
    setIsSaving(true);
    try {
      const payload = {
        allow_parallel_case_access: config.allow_parallel_case_access,
        assign_to_group_bucket: config.assign_to_group_bucket,
      };

      const res = await patchRequest(
        `/workflow/group-level/update-config/${group.id}`,
        payload
      );

      if (res.success) {
        toastApi.success("Configuration saved successfully.");
        onClose();
      } else {
        toastApi.error(res.data?.message || "Failed to save configuration.");
      }
    } catch (error) {
      handleError(error);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <SheetModal
      title={`Configuration for ${group?.group?.name || ""}`}
      isOpen={isOpen}
      onClose={onClose}
      onSave={handleSave}
      saveText="Save"
      isSaving={isSaving}
    >
      <div className="p-4 grid gap-3">
        {isLoading ? (
          <SetWorkflowGroupConfigSkeleton />
        ) : (
          <>
            <Label className="flex items-center space-x-3 border p-3 rounded-md transition-colors">
              <Checkbox
                id="allow_parallel_case_access"
                checked={config.allow_parallel_case_access}
                onCheckedChange={(checked) =>
                  handleCheckboxChange("allow_parallel_case_access", !!checked)
                }
              />
              <span>
                Allow multiple users to work on a case simultaneously.
              </span>
            </Label>

            <Label className="flex items-center space-x-3 border p-3 rounded-md transition-colors">
              <Checkbox
                id="assign_to_group_bucket"
                checked={config.assign_to_group_bucket}
                onCheckedChange={(checked) =>
                  handleCheckboxChange("assign_to_group_bucket", !!checked)
                }
              />
              <span>Assign the case to a group bucket.</span>
            </Label>
          </>
        )}
      </div>
    </SheetModal>
  );
};

export default SetConfigModal;
