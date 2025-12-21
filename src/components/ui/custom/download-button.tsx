import { Download } from "lucide-react";
import React from "react";
import { Button } from "@/components/ui/button";

const iconSizes = {
  xs: 12,
  sm: 14,
  base: 16,
  lg: 20,
};

const buttonDimensions = {
  xs: "w-6 h-6",
  sm: "w-8 h-8",
  base: "w-9 h-9",
  lg: "w-10 h-10",
};

interface DownloadButtonProps {
  onClick?: () => void;
  disabled?: boolean;
  ariaLabel?: string;
  className?: string;
  size?: "xs" | "sm" | "base" | "lg";
  type?: "button" | "submit" | "reset";
}

const DownloadButton: React.FC<DownloadButtonProps> = ({
  onClick,
  disabled,
  ariaLabel,
  className,
  size = "base",
  type = "button",
}) => {
  const currentIconSize = iconSizes[size];
  const currentButtonDimensions = buttonDimensions[size];

  return (
    <Button
      variant="outline"
      size="icon"
      onClick={onClick}
      aria-label={ariaLabel || "Download"}
      disabled={disabled}
      className={`
        
        ${currentButtonDimensions}
        ${disabled ? "opacity-50 cursor-not-allowed" : ""}
        ${className || ""}
      `}
      type={type}
    >
      <Download size={currentIconSize} />
    </Button>
  );
};

export default DownloadButton;
