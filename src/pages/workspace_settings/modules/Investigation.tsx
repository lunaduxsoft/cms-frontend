import { Checkbox } from "@/components/ui/checkbox";
import AlertMessage from "@/components/ui/custom/alert";
import PageTitle from "@/components/ui/custom/page-title";
import SearchSelect from "@/components/ui/custom/search-select";
import SubmitButton from "@/components/ui/custom/submit-button";
import { Label } from "@/components/ui/label";
import { MasterDataItem, MasterKey } from "@/data/interfaces/shared.interface";
import { AppDispatch, RootState } from "@/store/store";
import {
  useAddInvestigationConfigMutation,
  useGetInvestigationConfigQuery,
  useUpdateInvestigationConfigMutation,
} from "@/store/workspace_settings/customisation/investigationApiSlice";
import { fetchMasterDataUnpaginated } from "@/store/workspace_settings/customisation/masterListSlice";
import { getRequest } from "@/utils/api-functions";
import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Button } from "@/components/ui/button";
import { usePermissions } from "@/routes/context/PermissionContext";
import { actionPermissions } from "@/routes/constants/permissionRouteMapping";
import { useGetAllDepartmentGroupsQuery } from "@/store/workspace_settings/team/departmentGroupSlice";
import { toastApi } from "@/components/toast/ToastProvider";

interface FormName {
  id: string;
  name: string;
  formTypeId: string;
}

const Investigation: React.FC = () => {
  const { hasPermission } = usePermissions();
  const dispatch = useDispatch<AppDispatch>();
  const [configId, setConfigId] = useState<string | null>(null);
  const [enableInvestigation, setEnableInvestigation] = useState(false);
  const [selectedFormTypeId, setSelectedFormTypeId] = useState<string>("");
  const [selectedFormNameIds, setSelectedFormNameIds] = useState<string[]>([]);
  const [dynamicFormNames, setDynamicFormNames] = useState<FormName[]>([]);
  const [loadingFormNames, setLoadingFormNames] = useState<boolean>(false);
  const [selectedDeptGroupId, setSelectedDeptGroupId] = useState<string>("");

  const formTypes = useSelector(
    (state: RootState) => state.masterList.data.FormType
  ) as MasterDataItem[];
  const {
    data: departmentGroupsResponse,
    isLoading: isDepartmentGroupLoading,
  } = useGetAllDepartmentGroupsQuery();

  const departmentGroups = departmentGroupsResponse?.data ?? [];

  const canManageInvestigation = hasPermission(
    actionPermissions.MANAGE_INVESTIGATIONS_CONFIG
  );

  useEffect(() => {
    dispatch(fetchMasterDataUnpaginated({ key: "FormType" as MasterKey }));
  }, [dispatch]);

  const {
    data: configData,
    isLoading: isConfigLoading,
    isError: isConfigError,
    error: configError,
    refetch: refetchConfig,
  } = useGetInvestigationConfigQuery();

  const [addInvestigationConfig, { isLoading: isAdding }] =
    useAddInvestigationConfigMutation();
  const [updateInvestigationConfig, { isLoading: isUpdating }] =
    useUpdateInvestigationConfigMutation();

  useEffect(() => {
    if (configData?.data) {
      const {
        id,
        is_enabled,
        form_type_id,
        investigation_configuration_form_mapping,
        group_id,
      } = configData.data;

      setConfigId(id ? id : null);
      setEnableInvestigation(Boolean(is_enabled));
      setSelectedDeptGroupId(group_id || "");
      setSelectedFormTypeId(form_type_id || "");

      const formIds =
        investigation_configuration_form_mapping?.map(
          (mapping: { form_id: string }) => mapping.form_id
        ) || [];
      setSelectedFormNameIds(formIds);

      if (form_type_id) {
        fetchFormsByType(form_type_id);
      }
    }
  }, [configData]);

  const fetchFormsByType = async (formTypeId: string) => {
    if (!formTypeId) {
      setDynamicFormNames([]);
      return;
    }
    setLoadingFormNames(true);
    try {
      const response = await getRequest(`/forms/form-type/${formTypeId}`);
      setDynamicFormNames(response.data.data || []);
    } catch (error) {
      toastApi.error("Failed to fetch form names for the selected type.");
      setDynamicFormNames([]);
    } finally {
      setLoadingFormNames(false);
    }
  };

  const handleFormTypeChange = (value: string | string[]) => {
    const formTypeId = Array.isArray(value) ? value[0] : value;
    setSelectedFormTypeId(formTypeId);
    setSelectedFormNameIds([]);
    setSelectedDeptGroupId("");
    fetchFormsByType(formTypeId);
  };

  const handleFormNameChange = (value: string | string[]) => {
    setSelectedFormNameIds(value as string[]);
  };

  const handleDeptGroupChange = (value: string | string[]) => {
    const deptGroupId = Array.isArray(value) ? value[0] : value;
    setSelectedDeptGroupId(deptGroupId);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      is_enabled: enableInvestigation,
      form_type_id: selectedFormTypeId,
      form_ids: selectedFormNameIds,
      group_id: selectedDeptGroupId || undefined,
    };

    try {
      let response;
      if (configId) {
        response = await updateInvestigationConfig({
          id: configId,
          ...payload,
        }).unwrap();
      } else {
        response = await addInvestigationConfig(payload).unwrap();
      }
      toastApi.success(
        response?.message || "Configuration saved successfully."
      );
    } catch (err: any) {
      console.error("Failed to save configuration:", err);
      toastApi.error(err.data?.message || "An unexpected error occurred.");
    }
  };

  const isSubmitting = isAdding || isUpdating;
  const configExists = Boolean(configId);

  const isSaveDisabled =
    isSubmitting ||
    loadingFormNames ||
    (enableInvestigation &&
      (!selectedFormTypeId || selectedFormNameIds.length === 0));

  const isActualError = isConfigError && (configError as any)?.status !== 404;

  if (isConfigLoading) {
    return (
      <div className="w-full lg:max-w-[85%] mx-auto mt-4">
        <PageTitle>Investigation</PageTitle>
        <AlertMessage>Loading configuration...</AlertMessage>
      </div>
    );
  }

  if (isActualError) {
    return (
      <div className="w-full lg:max-w-[85%] mx-auto mt-4">
        <PageTitle>Investigation</PageTitle>
        <AlertMessage variant="destructive">
          <p>
            Error loading configuration:{" "}
            {(configError as any)?.data?.message || "Server error"}
          </p>
          <Button onClick={refetchConfig} variant="outline" className="mt-2">
            Try Again
          </Button>
        </AlertMessage>
      </div>
    );
  }

  return (
    <div className="w-full lg:max-w-[85%] mx-auto mt-4">
      <PageTitle>Investigation</PageTitle>
      <AlertMessage className="mt-2">
        Set Investigation tab visibility and customize form configurations.
      </AlertMessage>

      <div className="mt-4">
        <form onSubmit={handleSubmit} className="space-y-6">
          <fieldset disabled={isSubmitting}>
            <div className="flex items-center mb-4 gap-2">
              <Checkbox
                id="enable-investigation"
                checked={enableInvestigation}
                onCheckedChange={(val: boolean) => setEnableInvestigation(val)}
                disabled={!canManageInvestigation}
              />
              <Label htmlFor="enable-investigation">
                Enable Investigation Module
              </Label>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="w-full">
                <Label htmlFor="form-type">
                  Form Type<span className="text-red-500 ml-1">*</span>
                </Label>
                <SearchSelect
                  value={selectedFormTypeId}
                  onValueChange={handleFormTypeChange}
                  placeholder="Select form type"
                  options={formTypes || []}
                  search={true}
                  disabled={!enableInvestigation || !canManageInvestigation}
                />
              </div>

              <div className="w-full">
                <Label htmlFor="form-name">
                  Form Name<span className="text-red-500 ml-1">*</span>
                </Label>
                <SearchSelect
                  value={selectedFormNameIds}
                  onValueChange={handleFormNameChange}
                  placeholder={
                    loadingFormNames
                      ? "Loading forms..."
                      : "Select form name(s)"
                  }
                  options={dynamicFormNames || []}
                  disabled={
                    !enableInvestigation ||
                    !selectedFormTypeId ||
                    loadingFormNames ||
                    !canManageInvestigation
                  }
                  search={true}
                  multi={true}
                />
              </div>
              <div className="w-full">
                <Label htmlFor="department-group">Department Group</Label>
                <SearchSelect
                  value={selectedDeptGroupId}
                  onValueChange={handleDeptGroupChange}
                  placeholder="Select department group"
                  options={departmentGroups || []}
                  disabled={
                    !enableInvestigation ||
                    !canManageInvestigation ||
                    isDepartmentGroupLoading
                  }
                  search={true}
                />
              </div>
            </div>
          </fieldset>

          <SubmitButton
            disabled={isSaveDisabled || !canManageInvestigation}
            isSubmitting={isSubmitting}
          >
            {configExists ? "Update" : "Save"}
          </SubmitButton>
        </form>
      </div>
    </div>
  );
};

export default Investigation;
