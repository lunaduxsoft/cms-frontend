import React, { ReactNode } from "react";

interface PageTitleProps {
  children: ReactNode;
  className?: string;
}

const PageTitle: React.FC<PageTitleProps> = ({ children, className }) => {
  const combinedClassName =
    `font-semibold flex items-center capitalize text-[28px] ${
      className || ""
    }`.trim();

  return <div className={combinedClassName}>{children}</div>;
};

export default PageTitle;
