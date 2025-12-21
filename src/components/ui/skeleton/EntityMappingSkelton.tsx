import React from "react";
import { Skeleton } from "@/components/ui/skeleton";

const EntityMappingSkeleton: React.FC = () => {
  return (
    <div className="flex gap-4">
      {Array.from({ length: 1 }, (_, index) => (
        <div
          key={index}
          className="w-[300px] flex-shrink-0 border-x border-gray-200 flex flex-col"
        >
          <div className="p-4 border-b border-gray-200">
            <Skeleton className="h-6 w-3/4" />
          </div>
          <div className="py-2.5 px-4 space-y-3 overflow-y-auto h-[400px]">
            {Array.from({ length: 5 }, (_, idx) => (
              <Skeleton key={idx} className="h-5 w-full" />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

export default EntityMappingSkeleton;
