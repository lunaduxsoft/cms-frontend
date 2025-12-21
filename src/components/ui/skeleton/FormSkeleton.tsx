import { Skeleton } from "@/components/ui/skeleton";

interface FormSkeletonProps {
  fields?: number;
  columns?: 1 | 2;
  mainClassname?: string;
}

const FormSkeleton: React.FC<FormSkeletonProps> = ({
  fields = 5,
  columns = 1,
  mainClassname,
}) => {
  return (
    <div
      className={`lg:max-w-[65%] py-6 px-4 md:px-6 lg:px-8 mx-auto space-y-6 ${mainClassname}`}
    >
      <Skeleton className="h-8 w-1/3" />
      <div
        className={`grid gap-4 ${
          columns === 2 ? "grid-cols-2" : "grid-cols-1"
        }`}
      >
        {Array.from({ length: fields }).map((_, i) => (
          <div key={i} className="space-y-2">
            <Skeleton className="h-4 w-1/4" />
            <Skeleton className="h-10 w-full" />
          </div>
        ))}
      </div>
    </div>
  );
};

export default FormSkeleton;
