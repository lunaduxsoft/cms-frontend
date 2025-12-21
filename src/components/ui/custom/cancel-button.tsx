import React from "react";
import { Button as ShadCnButton } from "../button";
import { XCircle } from "lucide-react";

type BaseButtonProps = React.ComponentProps<typeof ShadCnButton>;

type ButtonSize = "xs" | "sm" | "md" | "lg" | "xl";

interface CustomButtonProps extends Omit<BaseButtonProps, "size"> {
  children: React.ReactNode;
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

const CancelButton: React.FC<CustomButtonProps> = ({
  children,
  isActive = true,
  size = "sm",
  className = "",
  ...props
}) => {
  const combinedClasses = `
    hover:no-underline shadow-none hover:bg-red-100/30 hover:border-red-200
    ${sizeClasses[size]}
    ${className}
  `;

  return (
    <ShadCnButton
      className={combinedClasses}
      variant={isActive ? "outline" : props.variant ?? "link"}
      {...props}
    >
      <span>
        <XCircle color="red" />
      </span>
      {children}
    </ShadCnButton>
  );
};

export default CancelButton;
