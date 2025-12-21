import { iconMap } from "@/utils/icon-map";
import React from "react";
import { Button } from "../button";

type Props = {
  iconName: keyof typeof iconMap;
  label: string;
  disabled?: boolean;
  loading?: boolean;
  onClick?: () => void;
  className?: string;
};

const IconButton: React.FC<Props> = ({
  iconName,
  label,
  disabled,
  loading,
  onClick,
  className,
}) => {
  const Icon = iconMap[iconName];
  const LoaderIcon = iconMap["Loader"];
  return (
    <Button
      className={`${className}`}
      disabled={disabled || loading}
      onClick={onClick}
    >
      {loading ? (
        <LoaderIcon className="w-4 h-4 animate-spin" />
      ) : (
        <Icon className="w-4 h-4" />
      )}{" "}
      {label}
    </Button>
  );
};

export default IconButton;
