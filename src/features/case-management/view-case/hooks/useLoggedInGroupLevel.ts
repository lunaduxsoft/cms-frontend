import { useMemo } from "react";

export const useLoggedInGroupLevel = (
  activeGroupLevel: any[] | null,
  currentLoggedInUserId: string | null
) => {
  return useMemo(() => {
    if (!activeGroupLevel || !currentLoggedInUserId) return null;

    // Flatten through each case_group_level
    for (const groupEntry of activeGroupLevel) {
      const groupLevel = groupEntry.case_group_level;
      if (!groupLevel) continue;

      // Check if this user exists in this group
      const userExists = groupLevel.case_user_level?.some(
        (userLevel: any) => userLevel.assigned_user_id === currentLoggedInUserId
      );

      if (userExists) {
        // Return the entire group block where this user belongs
        return {
          group_id: groupLevel.group?.id,
          group_level_id: groupLevel.id,
          group_name: groupLevel.group?.name,
          sequence_order: groupLevel.sequence_order,
          case_user_level: groupLevel.case_user_level,
        };
      }
    }

    return null;
  }, [activeGroupLevel, currentLoggedInUserId]);
};
