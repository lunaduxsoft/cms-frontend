import { Skeleton } from "../skeleton";

const MyAccountSkeleton = () => (
  <div className="space-y-6">
    <div className="flex items-center space-x-4">
      <Skeleton className="h-20 w-20 rounded-full" />
      <div className="w-full space-y-2">
        <Skeleton className="h-6 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
      </div>
    </div>
    <div className="grid grid-cols-1 gap-y-6 sm:grid-cols-2 sm:gap-x-6">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="flex items-start space-x-4">
          <Skeleton className="h-6 w-6 rounded" />
          <div className="w-full space-y-1">
            <Skeleton className="h-3 w-16" />
            <Skeleton className="h-5 w-40" />
          </div>
        </div>
      ))}
    </div>
  </div>
);
export default MyAccountSkeleton;
