import React from "react";
import { Skeleton } from "../skeleton";

const PermissionsSkeleton: React.FC = () => (
  <div className="flex flex-col md:flex-row md:gap-6 min-h-[400px]">
    <aside className="flex flex-row overflow-x-auto md:overflow-x-visible md:flex-col gap-2 pr-4 mb-4 md:mb-0 md:border-r md:w-56">
      <Skeleton className="h-9 w-36" />
      <Skeleton className="h-9 w-44" />
      <Skeleton className="h-9 w-32" />
    </aside>
    <main className="flex-1 space-y-8">
      <div className="flex items-center justify-between pb-2 border-b">
        <Skeleton className="h-7 w-48" />
        <div className="flex items-center gap-2">
          <Skeleton className="h-5 w-20" />
          <Skeleton className="h-5 w-5 rounded-sm" />
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <Skeleton className="h-6 w-1/3" />
          <Skeleton className="h-6 w-6 rounded-sm" />
        </div>
        <div className="pl-6 space-y-5 pt-3">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Skeleton className="h-5 w-5 rounded-sm" />
              <Skeleton className="h-5 w-2/4" />
            </div>
            <div className="pl-8 pt-1">
              <Skeleton className="h-10 w-full max-w-xs" />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Skeleton className="h-5 w-5 rounded-sm" />
            <Skeleton className="h-5 w-3/5" />
          </div>
        </div>
      </div>
    </main>
  </div>
);

export default PermissionsSkeleton;
