import React from "react";
import { Skeleton } from "@/components/ui/skeleton";

const EntityMasterSkeleton: React.FC = () => {
  return (
    <div className="p-4 space-y-4">
      {Array.from({ length: 3 }, (_, index) => (
        <div key={index} className="border rounded-md p-4">
          <div className="flex justify-between items-center">
            <Skeleton className="h-6 w-36" />
            <Skeleton className="h-8 w-24" />
          </div>
          <div className="mt-4">
            <Skeleton className="h-24 w-full" />
          </div>
        </div>
      ))}
    </div>
  );
};

export default EntityMasterSkeleton;
