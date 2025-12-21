import React from "react";
import { Button as ShadCnButton } from "../button";
import { CheckCircle, Loader2 } from "lucide-react";

type BaseButtonProps = React.ComponentProps<typeof ShadCnButton>;

type ButtonSize = "xs" | "sm" | "md" | "lg" | "xl";

interface CustomButtonProps extends Omit<BaseButtonProps, "size"> {
  children: React.ReactNode;
  isActive?: boolean;
  size?: ButtonSize;
  isSubmitting?: boolean;
  icon?: React.ReactNode; // 👈 optional custom icon prop
}

const sizeClasses: Record<ButtonSize, string> = {
  xs: "text-xs px-2 py-1",
  sm: "text-sm px-3 py-1.5",
  md: "text-base px-4 py-2",
  lg: "text-lg px-5 py-2.5",
  xl: "text-xl px-6 py-3",
};

const SubmitButton: React.FC<CustomButtonProps> = ({
  children,
  isActive = true,
  size = "sm",
  className = "",
  isSubmitting = false,
  icon,
  ...props
}) => {
  const combinedClasses = `
    ${sizeClasses[size]}
    ${className}
  `;

  return (
    <ShadCnButton
      className={combinedClasses}
      variant={isActive ? "default" : props.variant ?? "link"}
      {...props}
    >
      {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
      {!isSubmitting && (icon || <CheckCircle />)} {children}
    </ShadCnButton>
  );
};

export default SubmitButton;
