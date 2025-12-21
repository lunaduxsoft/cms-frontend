import React from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { Card } from "@/components/ui/card";

const ApprovalWorkflowSkeleton: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto space-y-6 p-4">
      <div className="flex justify-between items-center">
        <Skeleton className="h-6 w-64" />
        <div className="flex gap-2">
          <Skeleton className="h-8 w-20" />
          <Skeleton className="h-8 w-20" />
        </div>
      </div>
      <div className="space-y-2">
        <Skeleton className="h-4 w-36" />
        <Skeleton className="h-9 w-96" />
      </div>
      <div className="space-y-2">
        <Skeleton className="h-4 w-40" />
        <Skeleton className="h-24 w-full" />
      </div>
      <Card className="p-4 space-y-4">
        <Skeleton className="h-5 w-44" />
        <div className="flex gap-4">
          <Skeleton className="h-5 w-24" />
          <Skeleton className="h-5 w-28" />
        </div>
        <div className="space-y-3 mt-4">
          {[1, 2].map((i) => (
            <div
              key={i}
              className="flex items-center gap-2 flex-wrap border p-3 rounded-md"
            >
              <Skeleton className="h-5 w-8" />
              <Skeleton className="h-9 w-36" />
              <Skeleton className="h-9 w-36" />
              <Skeleton className="h-9 w-36" />
              <Skeleton className="h-9 w-56" />
              <Skeleton className="h-8 w-8 rounded-full" />
            </div>
          ))}
          <Skeleton className="h-5 w-28" />
        </div>
      </Card>
      <Card className="p-4 space-y-4">
        <Skeleton className="h-5 w-44" />
        {[1, 2].map((i) => (
          <div
            key={i}
            className="flex items-center gap-3 p-3 border rounded-lg"
          >
            <Skeleton className="h-8 w-8 rounded-full" />
            <Skeleton className="h-9 w-40" />
            <Skeleton className="h-9 w-40" />
            <Skeleton className="h-8 w-8 rounded-md" />
          </div>
        ))}
        <div className="flex items-center gap-2">
          <Skeleton className="h-8 w-8 rounded-md" />
          <Skeleton className="h-5 w-32" />
        </div>
      </Card>
    </div>
  );
};

export default ApprovalWorkflowSkeleton;
