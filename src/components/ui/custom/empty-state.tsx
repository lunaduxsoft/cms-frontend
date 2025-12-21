import React from "react";
import { FileX, RefreshCw, LucideIcon } from "lucide-react";
import { Paragraph, SmallText } from "./typography";

export interface EmptyStateProps {
  isLoading?: boolean;
  icon?: LucideIcon;
  title?: string;
  description?: string;
  className?: string;
}

const EmptyState: React.FC<EmptyStateProps> = ({
  isLoading = false,
  icon: Icon = FileX,
  title = "No Results Found",
  description = "",
  className = "",
}) => {
  if (isLoading) {
    return (
      <div
        className={`flex flex-col items-center justify-center py-10 text-center ${className}`}
      >
        <RefreshCw className="animate-spin text-gray-400 mb-3" size={26} />
        <SmallText className="text-gray-500">Loading...</SmallText>
      </div>
    );
  }

  return (
    <div
      className={`flex flex-col items-center justify-center py-10 text-center ${className}`}
    >
      <Icon className="text-gray-400 mb-1" size={26} />
      <Paragraph variant="muted">{title}</Paragraph>
      {description && <SmallText variant="muted">{description}</SmallText>}{" "}
    </div>
  );
};

export default EmptyState;
