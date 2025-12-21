import React from "react";
import { Skeleton } from "../skeleton";

const LogsSkeleton: React.FC = ({ count = 5 }: { count?: number }) => {
  return (
    <div>
      {[...Array(count)].map((_, index) => (
        <div key={index} className="flex items-start gap-4">
          <Skeleton className="h-8 w-8 rounded-full" />
          <div className="space-y-2">
            <Skeleton className="h-4 w-[250px]" />
            <Skeleton className="h-4 w-[200px]" />
          </div>
        </div>
      ))}
    </div>
  );
};

export default LogsSkeleton;
