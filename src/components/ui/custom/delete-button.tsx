import { Trash2, X } from "lucide-react";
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
  isDeleting?: boolean;
  ariaLabel?: string;
  className?: string;
  size?: "xs" | "sm" | "base" | "lg";
  variant?: "delete" | "remove";
  type?: "button" | "submit" | "reset";
}

const DeleteButton: React.FC<DeleteButtonProps> = ({
  onClick,
  disabled,
  isDeleting,
  ariaLabel,
  className,
  size = "base",
  variant = "delete",
  type = "button",
}) => {
  const currentIconSize = iconSizes[size];
  const currentButtonDimensions = buttonDimensions[size];

  return (
    <button
      onClick={onClick}
      className={`
        p-1 rounded-md border text-[#D83025] transition
        flex items-center justify-center
        ${currentButtonDimensions}
        ${
          isDeleting
            ? "bg-[#D83025] border-transparent text-white"
            : "border-[#DADCE0]"
        }
        ${
          isDeleting
            ? ""
            : "hover:bg-[#D83025] hover:border-transparent hover:text-white cursor-pointer"
        }
        ${disabled || isDeleting ? "opacity-50 cursor-not-allowed" : ""}
        ${className || ""}
      `}
      aria-label={ariaLabel || "Delete"}
      disabled={disabled || isDeleting}
      type={type}
    >
      {isDeleting ? (
        <div
          className="border-2 border-white border-t-transparent rounded-full animate-spin"
          style={{
            width: `${currentIconSize}px`,
            height: `${currentIconSize}px`,
          }}
        />
      ) : variant === "delete" ? (
        <Trash2 size={currentIconSize} />
      ) : (
        <X size={currentIconSize} />
      )}
    </button>
  );
};

export default DeleteButton;
