import { Skeleton } from "@/components/ui/skeleton";

const ImageSkeleton = () => {
  return (
    <div className="w-full aspect-video rounded-lg flex items-center justify-center">
      <Skeleton className="w-full h-full rounded-lg" />
    </div>
  );
};

export default ImageSkeleton;
