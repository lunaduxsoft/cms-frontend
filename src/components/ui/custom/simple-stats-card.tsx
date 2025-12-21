import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

interface SimpleStatCardProps {
  title: string;
  count: number | string;
  icon?: React.ComponentType<{ className?: string }>;
  color?: string;
  textColor?: string;
  loading?: boolean;
  onClick?: () => void;
  className?: string;
}

const SimpleStatCard: React.FC<SimpleStatCardProps> = ({
  title,
  count,
  icon: Icon,
  color = "bg-gray-100",
  textColor = "text-gray-700",
  loading = false,
  onClick,
  className,
}) => {
  return (
    <Card
      className={cn(
        "group cursor-pointer transition-shadow hover:shadow-md h-fit",
        className
      )}
      onClick={onClick}
    >
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div>
            <p className={cn("text-sm font-medium", textColor)}>{title}</p>
            {loading ? (
              <Skeleton className="h-8 w-16 mt-1 rounded-md" />
            ) : (
              <div className={cn("text-3xl font-bold mt-1", textColor)}>
                {count}
              </div>
            )}
          </div>
          {Icon && (
            <div
              className={cn(
                "p-3 rounded-lg flex items-center justify-center",
                color
              )}
            >
              <Icon className={cn("w-6 h-6", textColor)} />
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default SimpleStatCard;
