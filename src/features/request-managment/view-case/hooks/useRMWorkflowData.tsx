import { useMemo } from "react";
import {
  useGetActiveApprovalLevelQuery,
  useGetApprovalWorkflowQuery,
} from "@/store/request-management/requestManagementApiSlice";

interface UseRequestManagementWorkflowDataArgs {
  requestId: string | number;
  skip?: boolean;
}

export const useRequestManagementWorkflowData = ({
  requestId,
  skip = false,
}: UseRequestManagementWorkflowDataArgs) => {
  const {
    data: activeApprovalLevelData,
    isLoading: isLoadingActiveLevel,
    isFetching: isFetchingActiveLevel,
    isError: isErrorActiveLevel,
    error: errorActiveLevel,
    refetch: refetchActiveLevel,
  } = useGetActiveApprovalLevelQuery(
    { requestId },
    { skip: !requestId || skip }
  );
  const noActiveLevel =
    isErrorActiveLevel && (errorActiveLevel as any)?.status === 404;
  const {
    data: approvalWorkflowData,
    isLoading: isLoadingWorkflow,
    isFetching: isFetchingWorkflow,
    isError: isErrorWorkflow,
    error: errorWorkflow,
    refetch: refetchWorkflow,
  } = useGetApprovalWorkflowQuery({ requestId }, { skip: !requestId || skip });

  const activeApprovalLevel = useMemo(
    () => ({
      data: activeApprovalLevelData?.data,
      isLoading: isLoadingActiveLevel,
      isFetching: isFetchingActiveLevel,
      isError: isErrorActiveLevel,
      noActiveLevel,
      error: errorActiveLevel,
      refetch: refetchActiveLevel,
    }),
    [
      activeApprovalLevelData,
      isLoadingActiveLevel,
      isFetchingActiveLevel,
      isErrorActiveLevel,
      errorActiveLevel,
      noActiveLevel,
    ]
  );

  const approvalWorkflow = useMemo(
    () => ({
      data: approvalWorkflowData?.data,
      isLoading: isLoadingWorkflow,
      isFetching: isFetchingWorkflow,
      isError: isErrorWorkflow,
      error: errorWorkflow,
      refetch: refetchWorkflow,
    }),
    [
      approvalWorkflowData,
      isLoadingWorkflow,
      isFetchingWorkflow,
      isErrorWorkflow,
      errorWorkflow,
    ]
  );

  return {
    activeApprovalLevel,
    approvalWorkflow,
  };
};
