import React, { ReactNode } from "react";
import { Button } from "@/components/ui/button";

interface TabButtonProps {
  label: React.ReactNode;
  icon?: ReactNode;
  isActive: boolean;
  onClick: () => void;
  className?: string;
  disabled?: boolean;
  vertical?: boolean;
}

const TabButton: React.FC<TabButtonProps> = ({
  label,
  icon,
  isActive,
  onClick,
  className = "",
  disabled = false,
  vertical,
}) => {
  return (
    <div
      className={`${vertical ? "py-1" : "py-2.5 pt-3"} border-primary ${
        isActive && !vertical ? "border-b" : ""
      } ${className}`}
    >
      <Button
        className={`hover:no-underline font-light shadow-none hover:text-primary w-full ${
          vertical ? "justify-start text-left" : "justify-center"
        } ${
          isActive
            ? "text-primary border-[#BED5FF] bg-[#F0F4FB] hover:bg-[#F0F4FB]"
            : "text-muted"
        }`}
        onClick={onClick}
        variant={isActive ? "outline" : "link"}
        disabled={disabled}
      >
        {icon} {label}
      </Button>
    </div>
  );
};

export default TabButton;
