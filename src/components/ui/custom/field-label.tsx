import React from "react";
import { Label } from "@/components/ui/label";

interface FieldLabelProps {
  children: React.ReactNode;
  showStar?: boolean;
  htmlFor?: string;
  className?: string;
}

const FieldLabel: React.FC<FieldLabelProps> = ({
  children,
  showStar,
  htmlFor,
  className,
}) => {
  return (
    <Label htmlFor={htmlFor} className={`mb-[5px] ${className}`}>
      {children}
      {showStar && <span className="text-red-500 ml-1">*</span>}
    </Label>
  );
};

export default FieldLabel;
