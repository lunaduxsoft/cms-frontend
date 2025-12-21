import { Pencil } from "lucide-react";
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

interface EditButtonProps {
  onClick?: () => void;
  disabled?: boolean;
  isLoading?: boolean;
  ariaLabel?: string;
  className?: string;
  size?: "xs" | "sm" | "base" | "lg";
  type?: "button" | "submit" | "reset";
}

const EditButton: React.FC<EditButtonProps> = ({
  onClick,
  disabled,
  isLoading,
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
        p-1 rounded-md border transition flex items-center justify-center
        ${currentButtonDimensions}
        border-[#DADCE0] text-gray-600 bg-white
        hover:bg-gray-100 hover:border-gray-200
        focus:ring-1 focus:ring-gray-300 focus:outline-none
        disabled:opacity-50 disabled:cursor-not-allowed
        ${className || ""}
      `}
      aria-label={ariaLabel || "Edit"}
      disabled={disabled || isLoading}
      type={type}
    >
      {isLoading ? (
        <div
          className="border-2 border-gray-400 border-t-transparent rounded-full animate-spin"
          style={{
            width: `${currentIconSize}px`,
            height: `${currentIconSize}px`,
          }}
        />
      ) : (
        <Pencil size={currentIconSize} />
      )}
    </button>
  );
};

export default EditButton;
