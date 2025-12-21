import { useState, useCallback } from "react";
import { getRequest } from "@/utils/api-functions";
import { handleFetchError } from "@/utils/shared.utils";

export interface GroupLevelItem {
  id: string;
  group: { name: string };
  sequence_order: number;
  case_user_level: any[];
  [key: string]: any;
}

export const useGroupLevels = (caseId?: string) => {
  const [groupLevels, setGroupLevels] = useState<GroupLevelItem[] | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  const fetchGroupLevels = useCallback(async () => {
    if (!caseId) return;
    setLoading(true);
    try {
      const res = await getRequest(`/workflow-group-level/${caseId}`);
      if (res.success) {
        setGroupLevels(res.data?.data ?? null);
      }
    } catch (error) {
      handleFetchError(error);
    } finally {
      setLoading(false);
    }
  }, [caseId]);

  return { groupLevels, loading, fetchGroupLevels };
};
