import React from "react";
import { FileX } from "lucide-react";
import { H4, SmallText } from "./typography";

export interface TableNoDataProps {
  icon?: React.ComponentType<{ size?: number; className?: string }>;
  title?: string;
  description?: string;
  className?: string;
  button?: React.ReactNode;
}

const TableNoData: React.FC<TableNoDataProps> = ({
  icon: Icon = FileX,
  title = "No data available",
  description = "You're all caught up. Start creating cases to get started.",
  className = "",
  button,
}) => {
  return (
    <div
      className={`flex flex-col items-center justify-center py-16 text-center h-full border-t w-full ${className}`}
    >
      <Icon className="text-muted mb-4" size={64} />
      <H4 variant="default" className="mb-2 font-normal">
        {title}
      </H4>
      {description && <SmallText variant="muted">{description}</SmallText>}
      {button && button}
    </div>
  );
};

export default TableNoData;
