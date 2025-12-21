import React from "react";
import { Skeleton } from "@/components/ui/skeleton";

const FormDetailsSkeleton: React.FC = () => {
  return (
    <div className="flex h-[calc(100vh-20px)] mt-[-12px] mx-[-20px] overflow-hidden">
      <div className="w-full lg:w-1/3 lg:border-r pt-4 flex flex-col">
        <div className="z-10 border-b p-4 pt-0">
          <Skeleton className="h-4 w-32 mb-2" />
          <Skeleton className="h-10 w-full" />
        </div>
        <div className="p-4 space-y-3">
          {[...Array(6)].map((_, i) => (
            <div
              key={i}
              className="flex justify-between items-center p-3 border rounded"
            >
              <div className="flex items-center gap-2">
                <Skeleton className="h-5 w-5" />
                <div className="space-y-2">
                  <Skeleton className="h-4 w-40" />
                  <Skeleton className="h-3 w-20" />
                </div>
              </div>
              <Skeleton className="h-5 w-5" />
            </div>
          ))}
        </div>
      </div>
      <div className="w-full lg:w-2/3 overflow-hidden flex flex-col">
        <div className="border-b px-8 pr-4 flex items-center justify-between gap-6 min-h-[58px]">
          <div className="flex gap-4 items-center">
            <Skeleton className="h-9 w-24" />
            <Skeleton className="h-9 w-28" />
            <Skeleton className="h-9 w-28" />
          </div>
          <div>
            <Skeleton className="h-9 w-36" />
          </div>
        </div>
        <div className="pt-4 px-4 border-b pb-4 flex">
          <div className="relative flex-grow mx-4">
            <Skeleton className="h-10 w-full" />
          </div>
        </div>
        <div className="flex-grow overflow-y-auto pt-4 px-4">
          <div className="px-4 space-y-4">
            {[...Array(4)].map((_, i) => (
              <div
                key={i}
                className="flex items-center gap-4 p-4 border rounded-lg"
              >
                <Skeleton className="h-8 w-6" />
                <div className="w-full space-y-2">
                  <Skeleton className="h-5 w-1/3" />
                  <Skeleton className="h-4 w-2/3" />
                </div>
                <Skeleton className="h-9 w-24" />
                <Skeleton className="h-9 w-20" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default FormDetailsSkeleton;
