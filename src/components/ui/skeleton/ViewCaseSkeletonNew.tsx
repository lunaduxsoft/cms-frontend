import React from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { Card } from "@/components/ui/card";

const ViewCaseSkeletonNew: React.FC = () => {
  return (
    <div className="absolute inset-0 flex items-center justify-center bg-white">
      <Card className="w-[98%] h-[97%] p-0 flex flex-col overflow-hidden rounded-2xl shadow-md">
        {/* Header Row */}
        <div className="p-3 border-b flex items-center gap-4 shrink-0 bg-white">
          <Skeleton className="h-8 w-8 rounded-lg" />
          <div className="grid grid-cols-6 gap-4 flex-1">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
          </div>
        </div>

        {/* Tab+Content Wrapper */}
        <div className="flex w-full h-full shrink-0 relative overflow-hidden">
          {/* Left Static Sidebar Skeleton */}
          <div className="w-[220px] min-w-[220px] border-r bg-white shrink-0 flex flex-col">
            <div className="flex flex-col gap-2 p-4">
              {[...Array(8)].map((_, i) => (
                <Skeleton key={i} className="h-7 w-full rounded-md" />
              ))}
            </div>
            <div className="mt-auto p-4 border-t">
              <Skeleton className="h-9 w-full rounded-md" />
            </div>
          </div>

          {/* Main Content Skeleton */}
          <div className="flex-1 min-w-0 flex flex-col">
            {/* Main tab header */}
            <div className="flex items-center justify-between border-b bg-white px-4 py-2 h-[50px]">
              <Skeleton className="h-5 w-48" />
              <div className="flex items-center gap-2">
                <Skeleton className="h-9 w-24 rounded-md" />
                <Skeleton className="h-9 w-24 rounded-md" />
              </div>
            </div>

            {/* Scrollable content */}
            <div className="flex-1 overflow-y-auto p-4 space-y-6">
              {/* Section 1 */}
              <div className="border rounded-lg p-4 space-y-4">
                <Skeleton className="h-5 w-40" />
                <Skeleton className="h-4 w-4/5" />
                <Skeleton className="h-4 w-3/5" />
              </div>

              {/* Section 2 */}
              <div className="border rounded-lg p-4 space-y-4">
                <Skeleton className="h-5 w-32" />
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-2/5" />
                <Skeleton className="h-4 w-1/2" />
              </div>

              {/* Section 3 */}
              <div className="border rounded-lg p-4 space-y-4">
                <Skeleton className="h-5 w-24" />
                <Skeleton className="h-4 w-5/6" />
                <Skeleton className="h-4 w-4/6" />
              </div>
            </div>
          </div>

          {/* Right Side Panel Skeleton (when visible) */}
          <div className="w-[360px] border-l bg-white shrink-0 hidden lg:flex flex-col">
            <div className="p-4 border-b">
              <Skeleton className="h-5 w-40" />
            </div>
            <div className="flex-1 p-4 space-y-6 overflow-y-auto">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="space-y-3">
                  <Skeleton className="h-4 w-2/5" />
                  <Skeleton className="h-4 w-4/5" />
                  <Skeleton className="h-4 w-3/5" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default ViewCaseSkeletonNew;
