import React from "react";
import { Skeleton } from "@/components/ui/skeleton";

const TrainingMaterialsSkeleton: React.FC = () => {
  return (
    <div className="space-y-3 mt-2">
      {[...Array(5)].map((_, i) => (
        <div
          key={i}
          className="border rounded-sm p-4 flex items-center justify-between"
        >
          <div className="flex flex-col gap-2 w-[70%]">
            <Skeleton className="h-4 w-48" />
            <Skeleton className="h-3 w-72" />
          </div>

          <Skeleton className="h-8 w-32 rounded-md" />
        </div>
      ))}
    </div>
  );
};

export default TrainingMaterialsSkeleton;
