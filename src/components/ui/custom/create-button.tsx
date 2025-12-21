import React from "react";
import { Button as ShadCnButton } from "../button";
import { Plus } from "lucide-react";

type BaseButtonProps = React.ComponentProps<typeof ShadCnButton>;

type ButtonSize = "xs" | "sm" | "md" | "lg" | "xl";

interface CustomButtonProps extends Omit<BaseButtonProps, "size"> {
  children: React.ReactNode;
  size?: ButtonSize;
}

const sizeClasses: Record<ButtonSize, string> = {
  xs: "text-xs px-2 py-1",
  sm: "text-sm px-3 py-1.5",
  md: "text-base px-4 py-2",
  lg: "text-lg px-5 py-2.5",
  xl: "text-xl px-6 py-3",
};

const CreateButton: React.FC<CustomButtonProps> = ({
  children,
  size = "sm",
  className = "",
  ...props
}) => {
  const combinedClasses = `
    ${sizeClasses[size]}
    ${className}
  `;

  return (
    <ShadCnButton className={combinedClasses} variant="default" {...props}>
      <Plus size={18} />
      {children}
    </ShadCnButton>
  );
};

export default CreateButton;
