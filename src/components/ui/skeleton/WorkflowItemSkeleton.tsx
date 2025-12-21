import { Skeleton } from "../skeleton";

const WorkflowItemSkeleton = () => {
  return (
    <div className="workflow-item border rounded-sm mb-2 p-4 flex items-center justify-between">
      <div className="flex gap-2 items-center flex-grow mr-4">
        <Skeleton className="h-5 w-5 rounded" />
        <div className="flex-grow">
          <Skeleton className="h-4 w-32 mb-2" />
          <Skeleton className="h-3 w-48" />
        </div>
      </div>
      <div className="flex items-center flex-shrink-0 space-x-2">
        <Skeleton className="h-5 w-14 rounded-full" />
        <Skeleton className="h-8 w-8 rounded" />
      </div>
    </div>
  );
};
export default WorkflowItemSkeleton;
