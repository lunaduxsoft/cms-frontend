import React from "react";
import { Skeleton } from "@/components/ui/skeleton";

/**
 * Skeleton loader for SetConfigModal content
 * Mimics two checkbox items during loading state.
 */
const SetWorkflowGroupConfigSkeleton: React.FC = () => {
  return (
    <div className="space-y-4">
      {[...Array(2)].map((_, index) => (
        <div
          key={index}
          className="flex items-center space-x-3 border p-3 rounded-md"
        >
          <Skeleton className="h-5 w-5 rounded-sm" />
          <Skeleton className="h-4 w-3/4" />
        </div>
      ))}
    </div>
  );
};

export default SetWorkflowGroupConfigSkeleton;
