import React from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { Card } from "@/components/ui/card";

const ViewCaseSkeleton: React.FC = () => {
  return (
    <div className="absolute inset-0 flex items-center justify-center bg-white">
      <Card className="w-[98%] h-[97%] p-0 flex flex-col overflow-hidden">
        <div className="p-4 py-2 border-b flex items-center gap-4 shrink-0">
          <Skeleton className="h-8 w-8 rounded-lg" />
          <Skeleton className="h-5 w-48" />
        </div>

        <div className="p-4 py-2 border-b flex justify-between items-center shrink-0">
          <div>
            <Skeleton className="h-3 w-32 mb-1.5" />
            <Skeleton className="h-5 w-40" />
          </div>
          <div className="flex items-center gap-2">
            <Skeleton className="h-9 w-24 rounded-md" />
            <Skeleton className="h-9 w-24 rounded-md" />
            <div className="w-px h-6 bg-gray-200 mx-2" />
            <Skeleton className="h-9 w-24 rounded-md" />
            <Skeleton className="h-9 w-9 rounded-md" />
          </div>
        </div>

        <div className="flex w-full h-full relative overflow-hidden">
          <div className="h-full flex flex-col w-[60%]">
            <div className="flex gap-2 justify-between border-b px-4 w-full bg-white z-10 shrink-0 py-2">
              <div className="flex items-center gap-2">
                <Skeleton className="h-10 w-32 rounded-lg" />
                <Skeleton className="h-10 w-32 rounded-lg" />
                <Skeleton className="h-10 w-32 rounded-lg" />
                <Skeleton className="h-10 w-24 rounded-lg" />
              </div>
              <div className="pt-1">
                <Skeleton className="h-9 w-28 rounded-md" />
              </div>
            </div>

            <div className="grow overflow-y-auto p-4 space-y-4">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="border-b pb-3">
                  <div className="flex justify-between items-center">
                    <Skeleton
                      className={`h-6 ${
                        i === 0 ? "w-1/2" : i === 1 ? "w-2/5" : "w-3/5"
                      }`}
                    />
                    <Skeleton className="h-8 w-8 rounded-full" />
                  </div>
                  {i === 0 && (
                    <div className="space-y-4 mt-4">
                      <div className="w-full">
                        <Skeleton className="h-4 w-1/4 mb-1.5" />
                        <Skeleton className="h-4 w-1/2" />
                      </div>
                      <div className="w-full">
                        <Skeleton className="h-4 w-1/3 mb-1.5" />
                        <Skeleton className="h-4 w-2/3" />
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="h-full w-[40%] border-l flex flex-col">
            <div className="p-2 border-b">
              <Skeleton className="h-10 w-full" />
            </div>

            <div className="flex justify-between gap-2 border-b px-2 py-1.5">
              <Skeleton className="h-10 w-1/2 rounded-lg" />
              <Skeleton className="h-10 w-1/2 rounded-lg" />
            </div>

            <div className="p-4">
              <div className="flex justify-between items-center mb-4">
                <Skeleton className="h-5 w-48" />
                <Skeleton className="h-4 w-24" />
              </div>
              <div className="relative space-y-6">
                <div className="absolute left-4 top-4 bottom-4 w-0.5 bg-gray-200" />
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="flex gap-2 items-start relative z-10">
                    <Skeleton className="w-8 h-8 rounded-full shrink-0" />
                    <div className="w-full pt-1">
                      <Skeleton
                        className={`h-4 mb-1.5 ${
                          i === 0 ? "w-3/5" : i === 1 ? "w-2/5" : "w-1/2"
                        }`}
                      />
                      <Skeleton
                        className={`h-3 ${
                          i === 0 ? "w-4/5" : i === 1 ? "w-3/5" : "w-2/3"
                        }`}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default ViewCaseSkeleton;
