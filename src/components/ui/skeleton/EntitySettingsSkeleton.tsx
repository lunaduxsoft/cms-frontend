import React from "react";
import { Skeleton } from "@/components/ui/skeleton";

const LEVEL_COUNT = 6;

const EntitySettingsSkeleton: React.FC = () => {
  return (
    <div className="p-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
        {Array.from({ length: LEVEL_COUNT }, (_, index) => (
          <div key={index} className="flex flex-col space-y-2">
            <div className="flex items-center space-x-2">
              <Skeleton className="h-4 w-4 rounded-sm" />
              <Skeleton className="h-4 w-24" />
            </div>
            <Skeleton className="h-10 w-full ml-6" />
          </div>
        ))}
      </div>
      <div className="mt-6">
        <Skeleton className="h-10 w-24" />
      </div>
    </div>
  );
};

export default EntitySettingsSkeleton;
