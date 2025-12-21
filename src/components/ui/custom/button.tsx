import React from "react";
import { Button as ShadCnButton } from "../button";

type BaseButtonProps = React.ComponentProps<typeof ShadCnButton>;

type ButtonSize = "xs" | "sm" | "md" | "lg" | "xl";

interface CustomButtonProps extends Omit<BaseButtonProps, "size"> {
  children: React.ReactNode;
  icon?: React.ReactNode;
  isActive?: boolean;
  size?: ButtonSize;
}

const sizeClasses: Record<ButtonSize, string> = {
  xs: "text-xs px-2 py-1",
  sm: "text-sm px-3 py-1.5",
  md: "text-base px-4 py-2",
  lg: "text-lg px-5 py-2.5",
  xl: "text-xl px-6 py-3",
};

const CustomButton: React.FC<CustomButtonProps> = ({
  children,
  icon,
  isActive = false,
  size = "md",
  className = "",
  ...props
}) => {
  const combinedClasses = `
    hover:no-underline font-light shadow-none hover:text-primary
    ${
      isActive
        ? "text-primary border-[#BED5FF] bg-[#F0F4FB] hover:bg-[#F0F4FB]"
        : "text-muted"
    }
    ${sizeClasses[size]}
    ${className}
  `;

  return (
    <ShadCnButton
      className={combinedClasses}
      variant={isActive ? "outline" : props.variant ?? "link"}
      {...props}
    >
      {icon && <span>{icon}</span>}
      {children}
    </ShadCnButton>
  );
};

export default CustomButton;
