import React from "react";
import { Skeleton } from "../skeleton";

const GroupItemSkeleton: React.FC = () => {
  return (
    <div className="border rounded-lg p-4 flex items-start space-x-3 bg-white relative">
      <Skeleton className="h-8 w-8 rounded-full flex-shrink-0" />{" "}
      <div className="flex-grow space-y-2">
        <Skeleton className="h-4 w-3/4" />
        <div className="flex items-center space-x-2">
          <Skeleton className="h-4 w-1/5" />
          <Skeleton className="h-4 w-1/5" />
          <Skeleton className="h-4 w-1/5" />
          <Skeleton className="h-4 w-1/5" />
        </div>
      </div>
      <Skeleton className="absolute top-2 right-2 h-8 w-8 rounded-full" />
    </div>
  );
};

export default GroupItemSkeleton;
