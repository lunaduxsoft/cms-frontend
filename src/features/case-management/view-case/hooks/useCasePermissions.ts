import { useMemo } from "react";
import { UserLevelCta } from "@/data/enums/workflows.enums";

const defaultCtaLabels = {
  [UserLevelCta.SEND_BACK]: "Send Back",
  [UserLevelCta.SEND_FOR_APPROVAL]: "Send for Approval",
  [UserLevelCta.APPROVE_AND_FORWARD]: "Approve & Forward",
  [UserLevelCta.APPROVE_AND_PUSH_TO_NEXT_DEPARTMENT]:
    "Approve & Push to Next Department",
  [UserLevelCta.ASSIGN_USER]: "Assign User",
  [UserLevelCta.REASSIGN]: "Reassign",
  [UserLevelCta.ASSIGN_GROUP]: "Assign Group",
};

export const useCasePermissions = (
  activeGroupLevel: any | null,
  currentLoggedInUserId: string | null
) => {
  return useMemo(() => {
    const getCtaConfig = (
      ctaMap: Map<string, any>,
      key: UserLevelCta,
      defaultLabel: string
    ) => {
      if (ctaMap.has(key)) {
        const config = ctaMap.get(key);
        return {
          ...config,
          label: config.label || defaultLabel,
        };
      }
      return null;
    };

    const defaultPermissions = {
      sendBack: { canPerform: false, config: null },
      sendForApproval: { canPerform: false, config: null },
      approveAndForward: { canPerform: false, config: null },
      approveAndPushToNext: { canPerform: false, config: null },
      assignUser: { canPerform: false, config: null },
      assignGroup: { canPerform: false, config: null },
      reassign: { canPerform: false, config: null },
      shouldShowSeparator: false,
      loggedInUserActiveLevel: null,
      canWrite: false,
    };

    const permissionsData = Array.isArray(activeGroupLevel)
      ? activeGroupLevel
      : activeGroupLevel?.data;

    if (
      !permissionsData ||
      !currentLoggedInUserId ||
      permissionsData.length === 0
    ) {
      return defaultPermissions;
    }

    const userLevelsInAllGroups = permissionsData.flatMap(
      (gl: any) => gl.case_group_level?.case_user_level || []
    );
    const loggedInUserActiveLevel = userLevelsInAllGroups.find((level: any) => {
      const isActive = level.latest_case_step_status?.step_status === "ACTIVE";
      if (!isActive) return false;
      if (level.assigned_role === "GROUP_ACTION") return true;
      return level.assigned_user_id === currentLoggedInUserId;
    });

    const canWrite = Boolean(loggedInUserActiveLevel);

    function checkIsAssigned(data: any[]): boolean {
      let isAssignedVariable = false;
      for (const item of data) {
        const latestStatus = item?.case_group_level?.latest_case_step_status;
        const stepStatus = latestStatus?.step_status;
        if (!latestStatus || stepStatus === "COMPLETED") {
          isAssignedVariable = true;
          break;
        }
      }

      return isAssignedVariable;
    }

    const isAssigned = checkIsAssigned(activeGroupLevel);

    if (!loggedInUserActiveLevel && !isAssigned) {
      return {
        ...defaultPermissions,
        assignUser: {
          canPerform: true,
          config: {
            key: UserLevelCta.ASSIGN_USER,
            label: defaultCtaLabels.ASSIGN_USER,
          },
        },
        loggedInUserActiveLevel: { fake: true },
        shouldShowSeparator: true,
      };
    }
    if (!loggedInUserActiveLevel) {
      return defaultPermissions;
    }
    const {
      sequence_order: currentSequence,
      set_cta_config,
      set_cta,
    } = loggedInUserActiveLevel;

    const ctaConfigMap = new Map<string, any>();

    if (
      set_cta_config &&
      Array.isArray(set_cta_config) &&
      set_cta_config.length > 0
    ) {
      set_cta_config.forEach((cta: any) => ctaConfigMap.set(cta.key, cta));
    } else if (set_cta && Array.isArray(set_cta)) {
      set_cta.forEach((ctaKey: string) =>
        ctaConfigMap.set(ctaKey, { key: ctaKey })
      );
    }

    const permissions = {
      sendBack: {
        canPerform:
          ctaConfigMap.has(UserLevelCta.SEND_BACK) && currentSequence > 1,
        config: getCtaConfig(
          ctaConfigMap,
          UserLevelCta.SEND_BACK,
          defaultCtaLabels.SEND_BACK
        ),
      },
      sendForApproval: {
        canPerform: ctaConfigMap.has(UserLevelCta.SEND_FOR_APPROVAL),
        config: getCtaConfig(
          ctaConfigMap,
          UserLevelCta.SEND_FOR_APPROVAL,
          defaultCtaLabels.SEND_FOR_APPROVAL
        ),
      },
      approveAndForward: {
        canPerform: ctaConfigMap.has(UserLevelCta.APPROVE_AND_FORWARD),
        config: getCtaConfig(
          ctaConfigMap,
          UserLevelCta.APPROVE_AND_FORWARD,
          defaultCtaLabels.APPROVE_AND_FORWARD
        ),
      },
      approveAndPushToNext: {
        canPerform: ctaConfigMap.has(
          UserLevelCta.APPROVE_AND_PUSH_TO_NEXT_DEPARTMENT
        ),
        config: getCtaConfig(
          ctaConfigMap,
          UserLevelCta.APPROVE_AND_PUSH_TO_NEXT_DEPARTMENT,
          defaultCtaLabels.APPROVE_AND_PUSH_TO_NEXT_DEPARTMENT
        ),
      },
      assignUser: {
        canPerform: ctaConfigMap.has(UserLevelCta.ASSIGN_USER),
        config: getCtaConfig(
          ctaConfigMap,
          UserLevelCta.ASSIGN_USER,
          defaultCtaLabels.ASSIGN_USER
        ),
      },
      assignGroup: {
        canPerform: ctaConfigMap.has(UserLevelCta.ASSIGN_GROUP),
        config: getCtaConfig(
          ctaConfigMap,
          UserLevelCta.ASSIGN_GROUP,
          defaultCtaLabels.ASSIGN_GROUP
        ),
      },
      reassign: {
        canPerform: ctaConfigMap.has(UserLevelCta.REASSIGN),
        config: getCtaConfig(
          ctaConfigMap,
          UserLevelCta.REASSIGN,
          defaultCtaLabels.REASSIGN
        ),
      },
      loggedInUserActiveLevel,
    };

    const shouldShowSeparator =
      permissions.sendBack.canPerform ||
      permissions.sendForApproval.canPerform ||
      permissions.approveAndForward.canPerform ||
      permissions.approveAndPushToNext.canPerform ||
      permissions.assignUser.canPerform ||
      permissions.reassign.canPerform ||
      permissions.assignGroup.canPerform;

    return { ...permissions, shouldShowSeparator, canWrite };
  }, [activeGroupLevel, currentLoggedInUserId]);
};
