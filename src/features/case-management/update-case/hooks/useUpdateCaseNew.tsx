import { useState, useEffect, useMemo } from "react";
import { useSelector, useDispatch } from "react-redux";
import { PaginationState } from "@tanstack/react-table";
import { MasterKey } from "@/data/interfaces/shared.interface";
import { RootState, AppDispatch } from "@/store/store";
import { fetchMasterDataUnpaginated } from "@/store/workspace_settings/customisation/masterListSlice";
import { usePermissions } from "@/routes/context/PermissionContext";
import { actionPermissions } from "@/routes/constants/permissionRouteMapping";
import { TatType } from "@/data/enums/case-management.enums";
import { useGetAllUsersQuery } from "@/store/workspace_settings/team/usersApiSlice";
import {
  useLazyGetSubStatusesQuery,
  useLazyEvaluateTargetDateQuery,
  useUpdateCaseDetailsMutation,
  useRequestTatExtensionMutation,
  useLazyGetTatInfoQuery,
  useGetExtensionRequestsQuery,
} from "@/store/case-management/updateCaseApiSlice";
import { handleError } from "@/utils/shared.utils";
import { extensionRequestsColumns } from "@/components/table/columns/case-management/tatExtensionRequestColumns";
import { toastApi } from "@/components/toast/ToastProvider";

interface UseUpdateCaseProps {
  caseId: string;
  caseStatusId: string;
  incidentCategorizationId: string;
  caseSubStatusId?: string;
  isActive: boolean;
  onSubmitSuccess: () => void;
  activeUserId?: string;
}

export const useUpdateCaseNew = ({
  caseId,
  incidentCategorizationId,
  caseStatusId,
  caseSubStatusId,
  isActive,
  onSubmitSuccess,
}: UseUpdateCaseProps) => {
  const dispatch = useDispatch<AppDispatch>();
  const { hasPermission } = usePermissions();

  const [isDirty, setIsDirty] = useState(false);

  const [selectedCaseStatus, setSelectedCaseStatus] =
    useState<string>(caseStatusId);
  const [selectedIncidentCategorization, setSelectedIncidentCategorization] =
    useState<string>(incidentCategorizationId);
  const [selectedIsActive, setSelectedIsActive] = useState<string>(
    String(isActive)
  );
  const [selectedSubStatus, setSelectedSubStatus] = useState<
    string | undefined
  >(caseSubStatusId);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>();
  const [targetDate, setTargetDate] = useState<Date | null>(null);
  const [tatInfo, setTatInfo] = useState<{
    [x: string]: any;
    id?: string;
    tat_days?: number;
  }>({});
  const [isExtensionModalOpen, setIsExtensionModalOpen] = useState(false);
  const [selectedExtensionUser, setSelectedExtensionUser] =
    useState<string>("");
  const [extensionDays, setExtensionDays] = useState<number | "">("");
  const [extensionReason, setExtensionReason] = useState<string>("");
  const [activeExtensionTab, setActiveExtensionTab] = useState<
    "request" | "history"
  >("request");
  const [historyPagination, setHistoryPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });

  const allowPastActionDate = hasPermission(
    actionPermissions.ALLOW_PAST_ACTION_DATE
  );

  const canUpdateIncidentStatus = hasPermission(
    actionPermissions.UPDATE_INCIDENT_STATUS
  );
  const canUpdateIncidentCategorization = hasPermission(
    actionPermissions.UPDATE_INCIDENT_CATEGORIZATION
  );
  const canUpdateCaseStageStatus = hasPermission(
    actionPermissions.UPDATE_CASE_STAGE_STATUS
  );
  const incidentCategorizations =
    useSelector(
      (state: RootState) => state.masterList.data.IncidentCategorization
    ) || [];

  const caseStatuses =
    useSelector((state: RootState) => state.masterList.data.CaseStatus) || [];
  const isLoadingMasterData = useSelector(
    (state: RootState) => state.masterList.loading
  );

  const { data: usersReponse } = useGetAllUsersQuery();
  const [
    fetchSubStatuses,
    { data: subStatusData, isLoading: isSubStatusLoading },
  ] = useLazyGetSubStatusesQuery();

  const subStatusOptions = subStatusData ?? [];
  const filters: Record<string, string> = caseId ? { caseId } : {};

  const [fetchTatInfo] = useLazyGetTatInfoQuery();
  const [evaluateTargetDate] = useLazyEvaluateTargetDateQuery();
  const [updateCaseDetails, { isLoading: isSaving }] =
    useUpdateCaseDetailsMutation();
  const [requestTatExtension, { isLoading: isSubmittingExtension }] =
    useRequestTatExtensionMutation();
  const { data: extensionHistoryData, isLoading: isHistoryLoading } =
    useGetExtensionRequestsQuery({
      pagination: historyPagination,
      filters,
    });

  const extensionUsers = useMemo(
    () =>
      (usersReponse?.data || []).map((user) => {
        const fullName = [user.first_name, user?.middle_name, user.last_name]
          .filter(Boolean)
          .join(" ");
        return {
          id: user.id,
          name: `${fullName}${user.email_id ? ` (${user.email_id})` : ""}`,
          fullName,
          email: user.email_id,
        };
      }),
    [usersReponse]
  );

  const historyColumns = useMemo(() => extensionRequestsColumns(), []);

  const areMasterDataOptionsLoading =
    isLoadingMasterData && caseStatuses.length === 0;

  const handleSaveChanges = async () => {
    const payload: any = {
      is_active: selectedIsActive === "true",
      incident_categorization_id:
        selectedIncidentCategorization === ""
          ? null
          : selectedIncidentCategorization,
      case_status_id: selectedCaseStatus,
    };
    if (selectedCaseStatus && selectedSubStatus && selectedDate) {
      payload.case_sub_status_id = selectedSubStatus;
      payload.case_tat_action_date = selectedDate.toISOString();
      if (targetDate) {
        payload.tat_due_date = targetDate.toISOString();
      }
    }

    try {
      await updateCaseDetails({ caseId, payload }).unwrap();
      toastApi.success("Case details updated successfully!");
      onSubmitSuccess();
      setIsDirty(false);
    } catch (error) {
      handleError(error);
    }
  };

  const handleCancel = () => {
    setSelectedCaseStatus(caseStatusId);
    setSelectedIsActive(String(isActive));
    setSelectedSubStatus(caseSubStatusId);
    setIsDirty(false);
  };

  const handleCaseStatusChange = (value: string | string[]) => {
    const newCaseStatus = value as string;
    setSelectedCaseStatus(newCaseStatus);
    setIsDirty(true);
    setTatInfo({});
    setSelectedDate(undefined);
    setSelectedSubStatus(undefined);
    setTargetDate(null);
    if (newCaseStatus) {
      fetchSubStatuses(newCaseStatus, true);
    }
  };

  const handleSubStatusChange = (value: string | string[]) => {
    const newSubStatus = value as string;
    setSelectedSubStatus(newSubStatus);
    setIsDirty(true);
  };

  const handleDateChange = (date: Date | undefined) => {
    setSelectedDate(date);
    setIsDirty(true);
  };

  const handleExtensionRequest = async () => {
    if (
      !selectedExtensionUser ||
      !extensionDays ||
      !extensionReason.trim() ||
      !selectedSubStatus
    ) {
      toastApi.error(
        "Please fill all required fields to request an extension."
      );
      return;
    }
    const payload: any = {
      case_id: caseId,
      tat_type: TatType.SUB_STATUS_TAT,
      approver_user_id: selectedExtensionUser,
      tat_extension_days: extensionDays,
      requester_remark: extensionReason.trim(),
    };
    payload.case_sub_status_tat_tracker_id = tatInfo?.id;
    try {
      await requestTatExtension(payload).unwrap();
      toastApi.success("Extension request submitted successfully!");
      resetExtensionForm();
      setActiveExtensionTab("history");
    } catch (error) {
      handleError(error);
    }
  };

  const openExtensionModal = () => setIsExtensionModalOpen(true);

  const closeExtensionModal = () => {
    setIsExtensionModalOpen(false);
    setSelectedExtensionUser("");
    setExtensionDays("");
    setExtensionReason("");
    setActiveExtensionTab("request");
  };

  useEffect(() => {
    dispatch(fetchMasterDataUnpaginated({ key: "CaseStatus" as MasterKey }));
    dispatch(
      fetchMasterDataUnpaginated({ key: "IncidentCategorization" as MasterKey })
    );
  }, [dispatch]);

  useEffect(() => {
    if (caseStatusId) {
      fetchSubStatuses(caseStatusId, true);
    }
  }, [caseStatusId, fetchSubStatuses]);

  useEffect(() => {
    const fetchAndSetTatInfo = async () => {
      if (selectedSubStatus && subStatusOptions.length > 0) {
        const subStatusDetails = subStatusOptions.find(
          (s: any) => s.id === selectedSubStatus
        );
        const tatDaysFromDropdown = subStatusDetails?.tat_days;
        try {
          const apiData = await fetchTatInfo({
            caseId,
            subStatusId: selectedSubStatus,
          }).unwrap();
          const finalTatDays = tatDaysFromDropdown ?? apiData.tat_days;
          setTatInfo({ ...apiData, tat_days: finalTatDays });
          setSelectedDate(
            apiData.case_tat_action_date
              ? new Date(apiData.case_tat_action_date)
              : new Date()
          );
        } catch {
          setTatInfo({ tat_days: tatDaysFromDropdown });
          setSelectedDate(new Date());
        }
      }
    };
    fetchAndSetTatInfo();
  }, [selectedSubStatus, subStatusOptions, caseId, fetchTatInfo]);

  useEffect(() => {
    const evaluateAndSetTargetDate = async () => {
      if (selectedSubStatus && selectedDate) {
        try {
          const dateString = await evaluateTargetDate({
            sub_status_id: selectedSubStatus,
            case_tat_action_date: selectedDate.toISOString(),
          }).unwrap();
          setTargetDate(dateString ? new Date(dateString) : null);
        } catch {
          setTargetDate(null);
        }
      } else {
        setTargetDate(null);
      }
    };
    evaluateAndSetTargetDate();
  }, [selectedSubStatus, selectedDate, evaluateTargetDate]);
  const resetExtensionForm = () => {
    setSelectedExtensionUser("");
    setExtensionDays("");
    setExtensionReason("");
  };
  return {
    isDirty,
    isSaving,
    isExtensionModalOpen,
    activeExtensionTab,
    selectedIncidentCategorization,
    selectedCaseStatus,
    selectedIsActive,
    selectedSubStatus,
    selectedDate,
    targetDate,
    tatInfo,
    incidentCategorizations,
    caseStatuses,
    subStatusOptions,
    extensionUsers,
    extensionDays,
    extensionReason,
    selectedExtensionUser,
    extensionHistoryData,
    historyPagination,
    historyColumns,
    areMasterDataOptionsLoading,
    isSubStatusLoading,
    isSubmittingExtension,
    isHistoryLoading,
    canUpdateCaseStageStatus,
    canUpdateIncidentCategorization,
    canUpdateIncidentStatus,
    allowPastActionDate,
    setIsDirty,
    handleSaveChanges,
    handleCancel,
    handleCaseStatusChange,
    handleSubStatusChange,
    handleDateChange,
    setSelectedIsActive,
    setActiveExtensionTab,
    openExtensionModal,
    closeExtensionModal,
    handleExtensionRequest,
    setExtensionDays,
    setExtensionReason,
    setSelectedExtensionUser,
    setHistoryPagination,
    setSelectedIncidentCategorization,
  };
};
