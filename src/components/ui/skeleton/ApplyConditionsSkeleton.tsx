import React from "react";
import { Skeleton } from "@/components/ui/skeleton";

const ApplyConditionsSkeleton: React.FC = () => {
  return (
    <div className="space-y-6 pb-10">
      <div>
        <Skeleton className="h-6 w-1/2 mb-2" />
        <Skeleton className="h-4 w-3/4" />
      </div>

      <div className="space-y-4 border p-4 rounded-lg">
        <div className="flex items-center space-x-3">
          <Skeleton className="h-8 w-1/4" />
          <Skeleton className="h-8 w-1/4" />
          <Skeleton className="h-8 w-1/4" />
          <Skeleton className="h-8 w-8 rounded-full" />
        </div>
        <div className="flex items-center space-x-3">
          <Skeleton className="h-8 w-1/4" />
          <Skeleton className="h-8 w-1/4" />
          <Skeleton className="h-8 w-1/4" />
          <Skeleton className="h-8 w-8 rounded-full" />
        </div>
        <Skeleton className="h-10 w-24 rounded-md mt-4" />
      </div>

      <Skeleton className="h-10 w-full" />

      <div>
        <Skeleton className="h-6 w-1/4 mb-2" />
        <div className="flex items-center space-x-2">
          <Skeleton className="h-4 w-4 rounded-full" />
          <Skeleton className="h-4 w-20" />
        </div>
      </div>
    </div>
  );
};

export default ApplyConditionsSkeleton;
