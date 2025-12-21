import { useCallback, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "@/store/store";
import { fetchMasterDataUnpaginated } from "@/store/workspace_settings/customisation/masterListSlice";
import { getRequest } from "@/utils/api-functions";
import { MasterDataItem, MasterKey } from "@/data/interfaces/shared.interface";
import {
  NoticeConfigPayload,
  useAddNoticeConfigMutation,
  useGetNoticeConfigQuery,
  useUpdateNoticeConfigMutation,
} from "@/store/workspace_settings/modules/noticesModuleApiSlice";
import { usePermissions } from "@/routes/context/PermissionContext";
import { actionPermissions } from "@/routes/constants/permissionRouteMapping";
import { handleError, removeEmptyKeys } from "@/utils/shared.utils";
import { toastApi } from "@/components/toast/ToastProvider";

interface FormName {
  id: string;
  name: string;
  formTypeId: string;
}

export const useNoticeConfiguration = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { hasPermission } = usePermissions();

  const [enableNotice, setEnableNotice] = useState(false);
  const [insideCase, setInsideCase] = useState(false);
  const [selectedFormTypeId, setSelectedFormTypeId] = useState<string>("");
  const [selectedFormNameId, setSelectedFormNameId] = useState<string>("");
  const [dynamicFormNames, setDynamicFormNames] = useState<FormName[]>([]);
  const [loadingFormNames, setLoadingFormNames] = useState<boolean>(false);

  const canManageNotices = hasPermission(
    actionPermissions.MANAGE_NOTICES_CONFIG
  );

  const formTypes = useSelector(
    (state: RootState) => state.masterList.data.FormType
  ) as MasterDataItem[];

  const { data: configData, isLoading: isConfigLoading } =
    useGetNoticeConfigQuery();
  const [addNoticeConfig, { isLoading: isAdding }] =
    useAddNoticeConfigMutation();
  const [updateNoticeConfig, { isLoading: isUpdating }] =
    useUpdateNoticeConfigMutation();

  useEffect(() => {
    dispatch(fetchMasterDataUnpaginated({ key: "FormType" as MasterKey }));
  }, [dispatch]);

  const fetchFormsByType = useCallback(async (formTypeId: string) => {
    if (!formTypeId) {
      setDynamicFormNames([]);
      return;
    }
    setLoadingFormNames(true);
    try {
      const response = await getRequest(`/forms/form-type/${formTypeId}`);
      const forms = response?.data?.data || [];
      setDynamicFormNames(forms);
    } catch (error) {
      handleError(error);
    } finally {
      setLoadingFormNames(false);
    }
  }, []);

  useEffect(() => {
    if (configData?.data) {
      const { is_enabled, is_inside_case, form_type_id, form_id } =
        configData.data;
      setEnableNotice(Boolean(is_enabled));
      setInsideCase(Boolean(is_inside_case));

      const formTypeId = form_type_id || "";
      const formId = form_id || "";

      setSelectedFormTypeId(formTypeId);
      setSelectedFormNameId(formId);

      if (formTypeId) {
        fetchFormsByType(formTypeId);
      }
    }
  }, [configData, fetchFormsByType]);

  const handleFormTypeChange = (value: string | string[]) => {
    const formTypeId = Array.isArray(value) ? value[0] : value;
    setSelectedFormTypeId(formTypeId);
    setSelectedFormNameId("");
    fetchFormsByType(formTypeId);
  };

  const handleFormNameChange = (value: string | string[]) => {
    const formNameId = Array.isArray(value) ? value[0] : value;
    setSelectedFormNameId(formNameId);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const rawPayload: NoticeConfigPayload = {
      is_enabled: enableNotice,
      is_inside_case: insideCase,
      form_type_id: enableNotice ? selectedFormTypeId : "",
      form_id: enableNotice ? selectedFormNameId : "",
    };

    const payload: NoticeConfigPayload = removeEmptyKeys(
      rawPayload
    ) as NoticeConfigPayload;

    try {
      const action = configData?.data
        ? updateNoticeConfig(payload)
        : addNoticeConfig(payload);
      const response = await action.unwrap();
      toastApi.success(
        response?.message || "Configuration saved successfully."
      );
    } catch (err) {
      handleError(err);
    }
  };

  const isSubmitting = isAdding || isUpdating;
  const configExists = Boolean(configData?.data);
  const isSaveDisabled =
    isSubmitting ||
    loadingFormNames ||
    (enableNotice && (!selectedFormTypeId || !selectedFormNameId));

  return {
    enableNotice,
    setEnableNotice,
    insideCase,
    setInsideCase,
    selectedFormTypeId,
    selectedFormNameId,
    dynamicFormNames,
    loadingFormNames,
    formTypes,
    configExists,
    isConfigLoading,
    isSubmitting,
    isSaveDisabled,
    canManageNotices,
    handleFormTypeChange,
    handleFormNameChange,
    handleSubmit,
  };
};
