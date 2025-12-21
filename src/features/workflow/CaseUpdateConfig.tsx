import SearchSelect from "@/components/ui/custom/search-select";
import SheetModal from "@/components/ui/custom/sheet-modal";
import { Label } from "@/components/ui/label";
import { MasterKey } from "@/data/interfaces/shared.interface";
import { useLazyGetSubStatusesQuery } from "@/store/case-management/updateCaseApiSlice";
import { AppDispatch, RootState } from "@/store/store";
import { fetchMasterDataUnpaginated } from "@/store/workspace_settings/customisation/masterListSlice";
import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toastApi } from "@/components/toast/ToastProvider";
import { getRequest, postRequest } from "@/utils/api-functions";
import { handleError } from "@/utils/shared.utils";

interface CaseUpdateConfigProps {
  isOpen: boolean;
  onClose: () => void;
  workflowGroupLevel?: any;
  workflowGroupId: string;
  onUpdated?: () => void;
}

const CaseUpdateConfig: React.FC<CaseUpdateConfigProps> = ({
  isOpen,
  onClose,
  workflowGroupLevel,
  workflowGroupId,
  onUpdated,
}) => {
  const dispatch = useDispatch<AppDispatch>();
  const [selectedCaseStatus, setSelectedCaseStatus] = useState<string>("");
  const [selectedSubStatus, setSelectedSubStatus] = useState<string>("");

  const caseStatuses =
    useSelector((state: RootState) => state.masterList.data.CaseStatus) || [];

  const [
    fetchSubStatuses,
    { data: subStatusData, isLoading: isSubStatusLoading },
  ] = useLazyGetSubStatusesQuery();

  const subStatusOptions = subStatusData ?? [];

  useEffect(() => {
    dispatch(fetchMasterDataUnpaginated({ key: "CaseStatus" as MasterKey }));
  }, [dispatch]);

  const fetchConfig = async () => {
    const levelId = workflowGroupLevel?.update_case_config?.id;
    if (!levelId) return;

    setSelectedCaseStatus("");
    setSelectedSubStatus("");

    try {
      const response = await getRequest(
        `/workflows/set-case-update-config/${levelId}`
      );
      if (response.success) {
        const cfg = response?.data?.data[0];
        if (cfg.case_status_id) {
          setSelectedCaseStatus(cfg.case_status_id);
          fetchSubStatuses(cfg.case_status_id, true);
        }
        if (cfg.case_sub_status_id) {
          setSelectedSubStatus(cfg.case_sub_status_id);
        }
      } else {
        handleError(response?.error);
      }
    } catch (error) {
      handleError(error);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchConfig();
    }
  }, [isOpen]);

  const handleCaseStatusChange = (value: string | string[]) => {
    const newCaseStatus = value as string;
    setSelectedCaseStatus(newCaseStatus);
    setSelectedSubStatus("");

    if (newCaseStatus) fetchSubStatuses(newCaseStatus, true);
  };

  const handleSubStatusChange = (value: string | string[]) => {
    setSelectedSubStatus(value as string);
  };

  const getSubStatusPlaceholder = () => {
    if (isSubStatusLoading) return "Loading...";
    if (!isSubStatusLoading && subStatusOptions.length === 0)
      return "No Status available";
    return "Select Case Status";
  };

  const onSubmit = async () => {
    const isUpdating = !!workflowGroupLevel?.update_case_config?.id;
    const configItem: any = {};

    if (!isUpdating) {
      if (!selectedCaseStatus && !selectedSubStatus) {
        toastApi.error("Please select at least one option");
        return;
      }
      if (selectedCaseStatus) configItem.case_status_id = selectedCaseStatus;
      if (selectedSubStatus) configItem.case_sub_status_id = selectedSubStatus;
      configItem.workflow_user_level_id = workflowGroupLevel?.originalId;
    }

    if (isUpdating) {
      configItem.id = workflowGroupLevel.update_case_config.id;
      if (!selectedCaseStatus && !selectedSubStatus) {
        configItem.case_status_id = null;
        configItem.case_sub_status_id = null;
      } else {
        configItem.case_status_id = selectedCaseStatus || null;
        configItem.case_sub_status_id = selectedSubStatus || null;
      }
    }

    const payload = {
      workflow_group_id: workflowGroupId,
      user_update_case_config: configItem,
    };

    try {
      const res = await postRequest(
        `/workflows/set-case-update-config`,
        payload
      );
      if (res.success) {
        toastApi.success(
          isUpdating
            ? "Case update config updated successfully."
            : "Case update config added successfully."
        );
        onUpdated?.();
        onClose();
      } else {
        toastApi.error(
          res.data?.message || "Failed to submit case update config."
        );
      }
    } catch {
      toastApi.error("Something went wrong.");
    }
  };

  return (
    <SheetModal
      title="Case Update Configuration"
      isOpen={isOpen}
      onClose={onClose}
      onSave={onSubmit}
    >
      <div className="p-6 space-y-4">
        <div>
          <Label className="mb-1 block">Case Stage</Label>
          <SearchSelect
            value={selectedCaseStatus || ""}
            onValueChange={handleCaseStatusChange}
            options={caseStatuses}
            placeholder="Select Case Stage"
            search
          />
        </div>
        <div>
          <Label className="mb-1 block">Case Status</Label>
          <SearchSelect
            disabled={
              isSubStatusLoading ||
              (!isSubStatusLoading && subStatusOptions.length === 0)
            }
            value={selectedSubStatus || ""}
            onValueChange={handleSubStatusChange}
            options={subStatusOptions}
            placeholder={getSubStatusPlaceholder()}
            search
          />
        </div>
      </div>
    </SheetModal>
  );
};

export default CaseUpdateConfig;
