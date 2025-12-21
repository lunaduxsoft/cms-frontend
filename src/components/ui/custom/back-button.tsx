import { iconMap } from "@/utils/icon-map";
import React from "react";
import { SmallText } from "./typography";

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

interface BackButtonProps {
  onClick?: () => void;
  disabled?: boolean;
  ariaLabel?: string;
  className?: string;
  size?: "xs" | "sm" | "base" | "lg";
  variant?: "delete" | "remove";
  type?: "button" | "submit" | "reset";
  label?: string | null;
}

const BackButton: React.FC<BackButtonProps> = ({
  onClick,
  disabled,
  ariaLabel,
  className,
  size = "base",
  type = "button",
  label = null,
}) => {
  const currentIconSize = iconSizes[size];
  const currentButtonDimensions = buttonDimensions[size];
  const LeftArrowIcon = iconMap["LeftArrow"];
  return (
    <button
      onClick={onClick}
      className={`
        group p-0 w-fit gap-2 hover:text-primary transition
        flex items-center justify-center
        ${currentButtonDimensions}
        ${disabled ? "opacity-50 cursor-not-allowed" : ""}
        ${className || ""}
      `}
      aria-label={ariaLabel || "Go Back"}
      disabled={disabled}
      type={type}
    >
      <LeftArrowIcon size={currentIconSize} />
      {label && (
        <SmallText className="group-hover:text-primary">{label}</SmallText>
      )}
    </button>
  );
};

export default BackButton;
