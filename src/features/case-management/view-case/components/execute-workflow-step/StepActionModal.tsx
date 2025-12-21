import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import SheetModal from "@/components/ui/custom/sheet-modal";
import { AppDispatch, RootState } from "@/store/store";
import { fetchMasterDataUnpaginated } from "@/store/workspace_settings/customisation/masterListSlice";
import { MasterDataItem, MasterKey } from "@/data/interfaces/shared.interface";
import { UserLevelCta } from "@/data/enums/workflows.enums";
import { handleError } from "@/utils/shared.utils";
import {
  caseApiSlice,
  useExecuteWorkflowStepMutation,
  useGetCaseAssigmentQuery,
  useGetWorkflowUserLevelsQuery,
} from "@/store/case-management/caseManagementApiSlice";
import SearchSelect from "@/components/ui/custom/search-select";
import { useGetUsersByDepartmentQuery } from "@/store/workspace_settings/team/usersApiSlice";
import { SmallText } from "@/components/ui/custom/typography";
import { toastApi } from "@/components/toast/ToastProvider";
import UserSearchFilter from "./UserSearchFilter";
import { useGroupLevels } from "../../hooks/useGroupLevels";

interface StepActionModalProps {
  isOpen: boolean;
  onClose: () => void;
  actionConfig: {
    key: UserLevelCta;
    label?: string;
    allow_user_selection?: boolean;
    allow_multiple_group_selection?: boolean;
  } | null;
  caseId: string;
  activeUserLevel: {
    id: string;
    assigned_user_id: string;
  } | null;
  onSuccessAll: () => void;
  caseStatus: string;
  activeGroupLevelId: string;
  caseStepId: string;
  activeGroupLevel: any;
}

const StepActionModal: React.FC<StepActionModalProps> = ({
  isOpen,
  onClose,
  actionConfig,
  caseId,
  activeUserLevel,
  onSuccessAll,
  caseStatus,
  caseStepId,
  activeGroupLevel,
}) => {
  const dispatch = useDispatch<AppDispatch>();

  const {
    groupLevels,
    loading: groupLevelLoading,
    fetchGroupLevels,
  } = useGroupLevels(caseId);

  useEffect(() => {
    if (isOpen && actionConfig?.key === UserLevelCta.ASSIGN_GROUP)
      fetchGroupLevels();
  }, [isOpen, actionConfig, fetchGroupLevels]);

  const [remarks, setRemarks] = useState<string>("");
  const [selectedCaseStatusId, setSelectedCaseStatusId] = useState<
    string | null
  >(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [remarksError, setRemarksError] = useState<string | null>(null);
  const [assignToUserId, setAssignToUserId] = useState<string | null>(null);
  const [assignToUserError, setAssignToUserError] = useState<string | null>(
    null
  );
  const [assignToGroupId, setAssignToGroupId] = useState<string | null>(null);
  const [assignToGroupError, setAssignToGroupError] = useState<string | null>(
    null
  );
  const [openSearch, setOpenSearch] = useState(false);
  const [extraUsers, setExtraUsers] = useState<any[]>([]);

  const loggedInUser = useSelector((state: RootState) => state.auth.user);

  const caseStatuses = useSelector(
    (state: RootState) => state.masterList.data.CaseStatus
  ) as MasterDataItem[];
  const isLoadingMasterData = useSelector(
    (state: RootState) => state.masterList.loading
  );
  const [caseUserLevelId, setCaseUserLevelId] = useState<string | null>(null);

  const myActiveGroup = useMemo(() => {
    if (!activeGroupLevel || !Array.isArray(activeGroupLevel)) return null;
    return activeGroupLevel.find((level: any) =>
      level.case_group_level.case_user_level.some(
        (userLevel: any) => userLevel.assigned_user_id === loggedInUser?.id
      )
    );
  }, [activeGroupLevel, loggedInUser]);

  const groupLevelId = myActiveGroup?.case_group_level?.id;
  const groupId =
    myActiveGroup?.case_group_level?.group?.id ||
    activeGroupLevel?.[0]?.case_group_level?.group?.id;
  const loggedInUserGroupIds = useMemo(() => {
    if (loggedInUser?.groups) {
      return new Set(loggedInUser.groups.map((group: any) => group.id));
    }
    return new Set();
  }, [loggedInUser]);

  const departmentOptions = useMemo(() => {
    if (!activeGroupLevel || !Array.isArray(activeGroupLevel) || !groupLevels) {
      return [];
    }
    return groupLevels
      .filter(
        (level: any) =>
          activeGroupLevel.length > 0 &&
          level.id !== activeGroupLevel[0].group_level_id &&
          !loggedInUserGroupIds.has(level.group.id)
      )
      .map((level: any) => ({
        id: level.id,
        name: level.group.name,
      }));
  }, [activeGroupLevel, groupLevels, loggedInUserGroupIds]);

  const { data: workflowUsersResponse } = useGetWorkflowUserLevelsQuery(
    {
      id: groupLevelId,
    },
    { skip: !groupLevelId }
  );

  const { data: usersResponse } = useGetUsersByDepartmentQuery(
    {
      id: groupId,
    },
    { skip: !groupId }
  );
  const users = usersResponse?.data ?? [];
  const workflowUser = workflowUsersResponse?.data || [];
  const [executeWorkflowStep] = useExecuteWorkflowStepMutation();

  const getNextOrPreviousUser = (
    cta: UserLevelCta,
    currentUserLevel: any,
    allUserLevels: any[]
  ): string | null => {
    if (!currentUserLevel || !allUserLevels || allUserLevels.length === 0) {
      return null;
    }

    const currentSequence = currentUserLevel.sequence_order;

    // Determine if we need next or previous user based on CTA
    const needsNextUser = [
      UserLevelCta.SEND_FOR_APPROVAL,
      UserLevelCta.APPROVE_AND_FORWARD,
    ].includes(cta);

    const needsPreviousUser = [UserLevelCta.SEND_BACK].includes(cta);

    if (needsNextUser) {
      // Find the next user in sequence
      const nextUser = allUserLevels.find(
        (level: any) => level.sequence_order === currentSequence + 1
      );
      return nextUser?.id || null;
    }

    if (needsPreviousUser) {
      // Find the previous user in sequence
      const previousUser = allUserLevels.find(
        (level: any) => level.sequence_order === currentSequence - 1
      );
      return previousUser?.id || null;
    }

    return null;
  };

  // UseEffect to auto-select user when modal opens
  useEffect(() => {
    if (isOpen && actionConfig && activeGroupLevel) {
      const currentGroupLevel = activeGroupLevel[0]?.case_group_level;
      const allUserLevels = currentGroupLevel?.case_user_level || [];

      // Find the active user level
      const currentActiveUserLevel = allUserLevels.find(
        (level: any) => level.latest_case_step_status?.step_status === "ACTIVE"
      );

      // Auto-select next or previous user based on CTA
      if (
        actionConfig.key &&
        currentActiveUserLevel &&
        actionConfig.allow_user_selection !== false
      ) {
        const autoSelectedUserId = getNextOrPreviousUser(
          actionConfig.key,
          currentActiveUserLevel,
          allUserLevels
        );

        if (autoSelectedUserId) {
          setCaseUserLevelId(autoSelectedUserId);
        }
      }
    }
  }, [isOpen, actionConfig, activeGroupLevel]);

  // Users list of workflow users in current level
  const userOptions = useMemo(() => {
    if (!workflowUser || workflowUser.length === 0) return [];
    return workflowUser
      .filter(
        (user: any) =>
          user.assigned_user && user.assigned_user_id !== loggedInUser?.id
      )
      .map((user: any) => {
        const { first_name, middle_name, last_name, email_id } =
          user.assigned_user;
        const fullName = [first_name, middle_name, last_name]
          .filter(Boolean)
          .join(" ");
        return {
          id: user.id,
          value: user.id,
          name: fullName + (email_id ? ` (${email_id})` : ""),
          label: (
            <div className="flex gap-4">
              <SmallText className="mt-[2px]">{user.sequence_order}</SmallText>
              <div className="flex flex-col">
                <SmallText>{fullName}</SmallText>
                <SmallText variant="muted">{email_id}</SmallText>
              </div>
            </div>
          ),
        };
      });
  }, [workflowUser, loggedInUser]);

  // Users list of same department for assigning user excluding the logged-in user
  // Users list for assigning

  const assignUserOptions = useMemo(() => {
    const stepStatus = myActiveGroup?.case_group_level?.latest_case_step_status;

    const shouldMapUsers =
      myActiveGroup &&
      (stepStatus === null || stepStatus?.step_status === "COMPLETED");

    if (shouldMapUsers) {
      return (users || [])
        .filter((user: any) => user.id !== loggedInUser?.id)
        .map((user: any) => {
          const { first_name, last_name, email_id } = user;
          const fullName = `${first_name || ""} ${last_name || ""}`.trim();

          return {
            id: user.id,
            value: user.id,
            name: `${fullName} (${email_id || ""})`.trim(),
            label: (
              <div className="flex gap-4">
                <div className="flex flex-col">
                  <SmallText>{fullName}</SmallText>
                  <SmallText variant="muted">{email_id}</SmallText>
                </div>
              </div>
            ),
          };
        });
    }

    return (workflowUser || [])
      .filter(
        (user: any) =>
          user.assigned_user && user.assigned_user_id !== loggedInUser?.id
      )
      .map((user: any) => {
        const { first_name, middle_name, last_name, email_id } =
          user.assigned_user;
        const fullName = [first_name, middle_name, last_name]
          .filter(Boolean)
          .join(" ");

        return {
          id: user.id,
          value: user.id,
          name: fullName + (email_id ? ` (${email_id})` : ""),
          label: (
            <div className="flex gap-4">
              <SmallText className="mt-[2px]">{user.sequence_order}</SmallText>
              <div className="flex flex-col">
                <SmallText>{fullName}</SmallText>
                <SmallText variant="muted">{email_id}</SmallText>
              </div>
            </div>
          ),
        };
      });
  }, [myActiveGroup, users, workflowUser, loggedInUser]);

  const assignUserOptionsForReassign = useMemo(() => {
    const base = [...assignUserOptions];
    if (actionConfig?.key === UserLevelCta.REASSIGN && extraUsers.length > 0) {
      extraUsers.forEach((ex) => {
        const exists = base.some((o) => o.id === ex.id);
        if (!exists) {
          base.push({
            id: ex.id,
            value: ex.id,
            name: `${ex.first_name} ${ex.last_name} (${ex.email_id})`,
            label: (
              <div className="flex flex-col">
                <SmallText>
                  {ex.first_name} {ex.last_name}
                </SmallText>
                <SmallText variant="muted">{ex.email_id}</SmallText>
              </div>
            ),
          });
        }
      });
    }
    return base;
  }, [assignUserOptions, extraUsers, actionConfig?.key]);

  // Find caseStepId2 by matching logged-in user's groups
  const caseStepId2 = useMemo(() => {
    if (!Array.isArray(activeGroupLevel) || loggedInUserGroupIds.size === 0) {
      return null;
    }

    const matchedGroup = activeGroupLevel.find((level: any) =>
      loggedInUserGroupIds.has(level.case_group_level?.group?.id)
    );

    return matchedGroup?.case_group_level?.latest_case_step_status?.id || null;
  }, [activeGroupLevel, loggedInUserGroupIds]);

  const loggedInCaseUserLevel = useMemo(() => {
    if (!activeGroupLevel) return null;

    return activeGroupLevel[0]?.case_group_level?.case_user_level?.find(
      (lvl: any) => lvl.assigned_user_id === loggedInUser?.id
    );
  }, [activeGroupLevel, loggedInUser]);

  useEffect(() => {
    if (isOpen) {
      setRemarks("");
      setSelectedCaseStatusId(caseStatus || null);
      setAssignToUserId(null);
      setAssignToGroupId(null);
      setIsSubmitting(false);
      setRemarksError(null);
    }
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      const masterDataAvailable = caseStatuses && caseStatuses.length > 0;
      if (!masterDataAvailable && !isLoadingMasterData) {
        dispatch(
          fetchMasterDataUnpaginated({ key: "CaseStatus" as MasterKey })
        );
      }
    }
  }, [dispatch]);
  const { refetch: refetchAssignment } = useGetCaseAssigmentQuery({ caseId });
  const handleModalClose = () => {
    if (isSubmitting) return;
    onClose();
  };

  const handleSubmit = async () => {
    if (!actionConfig) return;

    setRemarksError(null);
    setAssignToUserError(null);

    let hasError = false;

    if (!remarks.trim()) {
      setRemarksError("Remarks are required.");
      hasError = true;
    }

    if (actionConfig.key === UserLevelCta.ASSIGN_USER && !assignToUserId) {
      setAssignToUserError("Please select a user to assign.");
      hasError = true;
    }
    const activeCaseUserLevel =
      activeGroupLevel[0]?.case_group_level?.case_user_level?.find(
        (lvl: any) => lvl.id === activeUserLevel?.id
      );

    const isGroupAction = activeCaseUserLevel?.assigned_role === "GROUP_ACTION";

    if (
      myActiveGroup &&
      myActiveGroup?.case_group_level?.latest_case_step_status === null
    ) {
      if (
        !activeUserLevel ||
        !activeUserLevel.id ||
        (!isGroupAction && !activeUserLevel.assigned_user_id)
      ) {
        toastApi.error(
          "Active user level details are missing. Cannot proceed."
        );
        hasError = true;
      }
    }

    if (hasError) {
      return;
    }

    setIsSubmitting(true);

    try {
      let stepExecutionPayload;
      const stepStatus =
        myActiveGroup?.case_group_level?.latest_case_step_status;

      const isAssigned =
        myActiveGroup &&
        (stepStatus === null || stepStatus?.step_status === "COMPLETED");
      if (actionConfig.key === UserLevelCta.ASSIGN_USER) {
        let onDemandLevel: any;
        if (isAssigned) {
          onDemandLevel = activeGroupLevel
            ?.flatMap((g: any) => g.case_group_level?.case_user_level || [])
            .find(
              (level: any) =>
                level.assigned_role === "ON_DEMAND" &&
                level.assigned_user_id === null
            );
          if (!onDemandLevel) {
            toastApi.error(
              "Configuration error: Could not find an 'ON_DEMAND' level in the workflow."
            );
            setIsSubmitting(false);
            return;
          }
        }

        stepExecutionPayload = {
          case_step_id: isAssigned ? caseStepId : caseStepId2,
          cta_type: actionConfig.key,
          remark: remarks?.trim(),
          ...(isAssigned && { assign_to_user_id: assignToUserId }),
          ...(!isAssigned &&
            !onDemandLevel && { case_user_level_id: assignToUserId }),
          ...(onDemandLevel && { case_user_level_id: onDemandLevel.id }),
        };
      } else if (actionConfig.key === UserLevelCta.REASSIGN) {
        const myCaseUserLevelId = loggedInCaseUserLevel?.id;
        const caseGroupLevelId = activeGroupLevel?.[0]?.case_group_level?.id;
        if (!myCaseUserLevelId || !caseGroupLevelId) {
          toastApi.error("Required workflow identifiers are missing.");
          setIsSubmitting(false);
          return;
        }
        stepExecutionPayload = {
          case_step_id: caseStepId,
          cta_type: UserLevelCta.REASSIGN,
          remark: remarks.trim(),
          assign_to_user_id: assignToUserId,
          case_user_level_id: myCaseUserLevelId,
          case_group_level_id: caseGroupLevelId,
        };
      } else if (actionConfig.key === UserLevelCta.ASSIGN_GROUP) {
        stepExecutionPayload = {
          case_step_id: caseStepId,
          cta_type: actionConfig.key,
          remark: remarks?.trim(),
          ...(assignToGroupId
            ? {
                case_group_level_ids: Array.isArray(assignToGroupId)
                  ? assignToGroupId
                  : [assignToGroupId],
              }
            : {}),
        };
      } else {
        stepExecutionPayload = {
          case_step_id: caseStepId,
          cta_type: actionConfig.key,
          remark: remarks?.trim(),
          ...(selectedCaseStatusId && { case_status_id: selectedCaseStatusId }),
          ...(caseUserLevelId && { case_user_level_id: caseUserLevelId }),
        };
      }
      const response = await executeWorkflowStep({
        caseId,
        payload: stepExecutionPayload,
      }).unwrap();

      if (response.statusCode === 201) {
        toastApi.success(
          response?.message ||
            `${actionConfig.label || "Action"} completed successfully!`
        );
        dispatch(
          caseApiSlice.util.invalidateTags([
            { type: "Case", id: "LIST" },
            { type: "Case", id: caseId },
          ])
        );
        await Promise.all([refetchAssignment()]);
        onSuccessAll();
        handleModalClose();
      } else {
        const errMessage = response?.error?.data?.message;
        toastApi.error(errMessage || "An unknown error occurred.");
      }
    } catch (error) {
      handleError(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const modalTitle = actionConfig?.label || "Perform Action";

  return (
    <SheetModal
      title={modalTitle}
      isOpen={isOpen}
      onClose={handleModalClose}
      onSave={handleSubmit}
      isSaving={isSubmitting}
    >
      <div className="space-y-4 p-6">
        {actionConfig?.key === UserLevelCta.REASSIGN && (
          <div>
            <div className="flex justify-between items-center">
              <Label className="flex justify-between items-center">
                Assign User <span className="text-red-500">*</span>
              </Label>
              <button
                className="text-primary text-sm"
                onClick={() => setOpenSearch(true)}
              >
                Search
              </button>
            </div>
            <SearchSelect
              value={assignToUserId || ""}
              onValueChange={(value) => {
                setAssignToUserId(value as string);
                if (assignToUserError) setAssignToUserError(null);
              }}
              placeholder="Select a User to Assign"
              options={assignUserOptionsForReassign}
              search
              disabled={isSubmitting}
            />
            {assignToUserError && (
              <p className="text-red-500 text-xs mt-2">{assignToUserError}</p>
            )}
          </div>
        )}
        {actionConfig?.key === UserLevelCta.ASSIGN_USER && (
          <div>
            <div className="flex justify-between items-center">
              <Label className="flex justify-between items-center">
                Assign User <span className="text-red-500">*</span>
              </Label>
            </div>
            <SearchSelect
              value={assignToUserId || ""}
              onValueChange={(value) => {
                setAssignToUserId(value as string);
                if (assignToUserError) setAssignToUserError(null);
              }}
              placeholder="Select a User to Assign"
              options={assignUserOptions}
              search
              disabled={isSubmitting}
            />
            {assignToUserError && (
              <p className="text-red-500 text-xs mt-2">{assignToUserError}</p>
            )}
          </div>
        )}

        {actionConfig?.key === UserLevelCta.ASSIGN_GROUP && (
          <div>
            <Label htmlFor="assign-group-select">
              Assign To Group <span className="text-red-500">*</span>
            </Label>
            <SearchSelect
              value={assignToGroupId || ""}
              onValueChange={(value) => {
                setAssignToGroupId(value as string);
                if (assignToGroupError) setAssignToGroupError(null);
              }}
              placeholder="Select a Group to Assign"
              options={departmentOptions}
              multi={!!actionConfig?.allow_multiple_group_selection}
              search={true}
              allowSelectAll={!!actionConfig?.allow_multiple_group_selection}
              disabled={isSubmitting || groupLevelLoading}
            />
            {assignToGroupError && (
              <p className="text-red-500 text-xs mt-2">{assignToGroupError}</p>
            )}
          </div>
        )}

        {actionConfig?.key !== UserLevelCta.ASSIGN_USER &&
          actionConfig?.key !== UserLevelCta.REASSIGN &&
          actionConfig?.key !== UserLevelCta.ASSIGN_GROUP && (
            <div>
              <div
                className={`${
                  actionConfig?.allow_user_selection === false ? "hidden" : ""
                }`}
              >
                <Label>Select User</Label>
                <SearchSelect
                  value={caseUserLevelId || ""}
                  onValueChange={(value) => setCaseUserLevelId(value as string)}
                  placeholder="Select a User"
                  options={userOptions}
                  search
                />
              </div>
            </div>
          )}
        <div>
          <Label htmlFor="remarks-textarea">
            Remarks <span className="text-red-500">*</span>
          </Label>
          <Textarea
            id="remarks-textarea"
            placeholder="Enter your remarks here..."
            value={remarks}
            onChange={(e) => {
              setRemarks(e.target.value);
              if (remarksError && e.target.value.trim()) {
                setRemarksError(null);
              }
            }}
            className="min-h-[100px]"
            disabled={isSubmitting}
          />
          {remarksError && (
            <p className="text-red-500 text-xs mt-2">{remarksError}</p>
          )}
        </div>
        <UserSearchFilter
          open={openSearch}
          onClose={() => setOpenSearch(false)}
          onUserSelect={(user) => {
            setAssignToUserId(user.id);

            setExtraUsers((prev) => {
              if (prev.some((u) => u.id === user.id)) return prev;
              return [...prev, user];
            });
          }}
        />
      </div>
    </SheetModal>
  );
};

export default StepActionModal;
