import { Skeleton } from "@/components/ui/skeleton";

const CaseWorkflowSkeleton = () => (
  <div className="space-y-2 pt-2 pr-1">
    {Array.from({ length: 5 }).map((_, index) => (
      <div
        key={index}
        className="flex items-center justify-between p-4 border rounded-sm"
      >
        <div className="flex gap-2 items-center flex-grow mr-4">
          <Skeleton className="h-5 w-5" />
          <div className="space-y-2 flex-grow">
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="h-3 w-2/3" />
          </div>
        </div>
        <Skeleton className="h-6 w-20 rounded-full" />
      </div>
    ))}
  </div>
);

export default CaseWorkflowSkeleton;
