import React from "react";
import { Skeleton } from "../skeleton";

const UserLevelFormSkeleton: React.FC = () => {
  return (
    <div className="relative border-b pb-8 mb-4">
      <Skeleton className="absolute top-2 right-2 h-7 w-7 rounded-full" />

      <div className="flex items-center space-x-3 mb-4">
        <Skeleton className="h-6 w-8" />
        <Skeleton className="h-4 w-4 rounded-sm" />
        <Skeleton className="h-4 w-16" />
        <Skeleton className="h-4 w-24 ml-4" />
      </div>

      <div className="pl-11 space-y-4">
        <div>
          <div className="flex items-center space-x-2">
            <Skeleton className="h-4 w-4 rounded-full mb-4" />
            <Skeleton className="h-4 w-32" />
          </div>
          <Skeleton className="h-10 w-full sm:w-2/3 md:w-1/2" />
        </div>

        <div>
          <div className="flex items-center space-x-2">
            <Skeleton className="h-4 w-4 rounded-full" />
            <Skeleton className="h-4 w-32" />
          </div>
          <Skeleton className="h-10 w-full sm:w-2/3 md:w-1/2" />
        </div>
      </div>
    </div>
  );
};

export default UserLevelFormSkeleton;
