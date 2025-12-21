import React from "react";
import { Skeleton } from "@/components/ui/skeleton";

const DependencyFormSkeleton: React.FC = () => {
  return (
    <div className="p-6">
      <div className="space-y-6">
        <div className="grid gap-2">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-10 w-full rounded-md" />
        </div>

        <div className="grid gap-2">
          <Skeleton className="h-4 w-36" />
          <Skeleton className="h-10 w-full rounded-md" />
        </div>

        <div className="grid gap-2">
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-10 w-full rounded-md" />
        </div>

        <div className="grid gap-2">
          <Skeleton className="h-4 w-36" />
          <Skeleton className="h-10 w-full rounded-md" />
        </div>

        <div className="grid">
          <Skeleton className="h-4 w-28" />
          <div className="space-y-1 mt-1">
            {[1, 2].map((i) => (
              <div key={i} className="flex items-center gap-2">
                <Skeleton className="h-9 w-full rounded-md" />
                <Skeleton className="h-9 w-9 rounded-md" />
              </div>
            ))}
            <Skeleton className="h-8 w-28 rounded-md" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default DependencyFormSkeleton;
