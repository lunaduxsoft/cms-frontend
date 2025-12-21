import React from "react";
import { twMerge } from "tailwind-merge";

interface ContainerProps {
  children: React.ReactNode;
  className?: string;
}

const Container: React.FC<ContainerProps> = ({ children, className }) => {
  const baseClasses =
    "flex flex-col h-full px-2 lg:max-w-[85%] mx-auto overflow-hidden";

  const mergedClasses = twMerge(baseClasses, className);

  return <div className={mergedClasses}>{children}</div>;
};

export default Container;
