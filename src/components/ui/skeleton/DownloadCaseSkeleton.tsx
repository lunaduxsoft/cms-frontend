import { Skeleton } from "../skeleton";

const DownloadCaseSkeleton = () => {
  return (
    <div className="space-y-6">
      {[
        { items: 1, headerWidth: "w-1/3" },
        { items: 3, headerWidth: "w-2/5" },
      ].map((skel, index) => (
        <div key={index} className="space-y-3">
          <Skeleton className={`h-5 ${skel.headerWidth}`} />
          <div className="pl-2 space-y-3 pt-2">
            {Array.from({ length: skel.items }).map((_, itemIndex) => (
              <div key={itemIndex} className="flex items-center space-x-3">
                <Skeleton className="h-4 w-4 rounded" />
                <Skeleton
                  className={`h-4 ${itemIndex % 2 === 0 ? "w-4/5" : "w-3/5"}`}
                />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

export default DownloadCaseSkeleton;
