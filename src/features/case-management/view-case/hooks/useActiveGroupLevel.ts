import { useState, useEffect, useCallback } from "react";
import { getRequest } from "@/utils/api-functions";
import { handleFetchError } from "@/utils/shared.utils";

export interface ActiveGroupLevelItem {
  case_group_level: any;
  [key: string]: any;
}

export const useActiveGroupLevel = (caseId?: string) => {
  const [activeGroupLevel, setActiveGroupLevel] = useState<
    ActiveGroupLevelItem[] | null
  >(null);
  const [loading, setLoading] = useState<boolean>(true);

  const fetchActive = useCallback(async () => {
    if (!caseId) return;
    setLoading(true);
    try {
      const res = await getRequest(
        `/view-workflow/active-group-level/${caseId}`
      );
      if (res.success) {
        const data = res.data?.data ?? [];
        setActiveGroupLevel(data.length > 0 ? data : null);
      }
    } catch (error) {
      handleFetchError(error);
    } finally {
      setLoading(false);
    }
  }, [caseId]);

  useEffect(() => {
    fetchActive();
  }, [fetchActive]);

  return {
    activeGroupLevel,
    loading,
    refetchActiveWorkflow: fetchActive,
  };
};
