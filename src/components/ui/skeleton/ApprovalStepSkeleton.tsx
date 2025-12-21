import { Skeleton } from "@/components/ui/skeleton";

const ApprovalStepSkeleton = () => (
  <div className="flex gap-2 items-start relative">
    <Skeleton className="w-8 h-8 rounded-full shrink-0" />
    <div className="pt-0.5 w-full">
      <Skeleton className="h-4 w-32" />
      <Skeleton className="h-3 w-48 mt-2" />
    </div>
  </div>
);

const DynamicApprovalFlowSkeleton = () => (
  <div className="relative py-4">
    <div
      className="absolute left-4 top-4 bottom-5 w-0.5 bg-gray-200"
      aria-hidden="true"
    />
    <div className="flex flex-col space-y-6">
      <ApprovalStepSkeleton />
      <ApprovalStepSkeleton />
      <ApprovalStepSkeleton />
    </div>
  </div>
);

const CaseApprovalFlowSkeleton = () => {
  return (
    <div className="p-6">
      {Array.from({ length: 2 }).map((_, index) => (
        <div key={index} className="mb-6">
          <Skeleton className="h-5 w-24 mb-3" />
          <DynamicApprovalFlowSkeleton />
        </div>
      ))}
    </div>
  );
};

export default CaseApprovalFlowSkeleton;
