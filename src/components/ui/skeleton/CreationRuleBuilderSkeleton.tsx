import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { H4 } from "@/components/ui/custom/typography";

const CreationRuleBuilderSkeleton = () => {
  return (
    <div>
      <div className="absolute inset-0 flex items-center justify-center bg-white bg-opacity-30 z-50">
        <Card className="relative w-[98%] h-[98%] bg-white shadow-lg rounded-2xl flex flex-col overflow-hidden">
          <div className="p-4 py-[10px] flex justify-between items-center shrink-0">
            <Skeleton className="h-9 w-9 rounded-md" />
          </div>
          <div className="flex justify-between items-center border-t border-b px-6 py-2">
            <Skeleton className="h-6 w-48" />
            <div className="flex justify-end gap-2">
              <Skeleton className="h-9 w-20" />
              <Skeleton className="h-9 w-20" />
            </div>
          </div>

          <CardContent className="mt-4 overflow-y-auto">
            <div className="lg:max-w-[100%] py-6 px-4 md:px-6 lg:px-8 mx-auto space-y-8">
              <div className="space-y-6">
                <div className="space-y-2">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-10 w-1/4" />
                </div>
                <div className="space-y-2">
                  <Skeleton className="h-4 w-40" />
                  <Skeleton className="h-20 w-2/3" />
                </div>
                <div className="space-y-2">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-10 w-1/4" />
                </div>
              </div>

              <div className="space-y-4">
                <H4>
                  <Skeleton className="h-6 w-40" />
                </H4>
                <div className="flex gap-4 mt-2">
                  <div className="flex items-center space-x-2">
                    <Skeleton className="h-4 w-4 rounded-full" />
                    <Skeleton className="h-4 w-20" />
                  </div>
                  <div className="flex items-center space-x-2">
                    <Skeleton className="h-4 w-4 rounded-full" />
                    <Skeleton className="h-4 w-28" />
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <H4>
                  <Skeleton className="h-6 w-24" />
                </H4>
                <Skeleton className="h-10 w-2/5" />
                <div className="mt-4 space-y-4">
                  <Skeleton className="h-48 w-full rounded-lg" />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default CreationRuleBuilderSkeleton;
