import { Eye } from "lucide-react";
import React from "react";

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

interface DeleteButtonProps {
  onClick?: () => void;
  disabled?: boolean;
  ariaLabel?: string;
  className?: string;
  size?: "xs" | "sm" | "base" | "lg";
  type?: "button" | "submit" | "reset";
}

const ViewButton: React.FC<DeleteButtonProps> = ({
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
    <button
      onClick={onClick}
      className={`
         p-1 rounded-md border border-[#DADCE0] text-muted
        hover:bg-primary/10 hover:border-transparent hover:text-primary
        transition cursor-pointer
        flex items-center justify-center
        ${currentButtonDimensions}
        ${disabled ? "opacity-50 cursor-not-allowed" : ""}
        ${className || ""}
      `}
      aria-label={ariaLabel || "Delete"}
      disabled={disabled}
      type={type}
    >
      <Eye size={currentIconSize} />
    </button>
  );
};

export default ViewButton;
