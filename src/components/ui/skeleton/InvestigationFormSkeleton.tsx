import React from "react";
import { Skeleton } from "../skeleton";

const InvestigationFormSkeleton: React.FC = () => {
  return (
    <div className="grid grid-cols-1 gap-6">
      {Array.from({ length: 12 }).map((_, index) => (
        <div className="space-y-2" key={index}>
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-10 w-full" />
        </div>
      ))}
    </div>
  );
};

export default InvestigationFormSkeleton;
