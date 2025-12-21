import React, { ReactNode } from "react";
import Sidebar from "./sidebar/Sidebar";
import MainNav from "./navigation/MainNav";
import clsx from "clsx";

interface MainAppLayoutProps {
  children: ReactNode;
  isCollapsed: boolean;
  isOpen: boolean;
  onCollapse: (collapsed: boolean) => void;
  onOpen: (open: boolean) => void;
  padded?: boolean;
  showSidebar?: boolean;
  showNavbar?: boolean;
  mainClassName?: string;
  contentWrapperClassName?: string;
}

const MainAppLayout: React.FC<MainAppLayoutProps> = ({
  children,
  isCollapsed,
  isOpen,
  onCollapse,
  onOpen,
  padded = true,
  showSidebar = true,
  showNavbar = true,
  mainClassName,
  contentWrapperClassName,
}) => {
  const mainContentClasses = clsx(
    "flex flex-col transition-all duration-300 relative",
    contentWrapperClassName,
    {
      "w-[calc(100%-100px)] min-w-[calc(100%-100px)]":
        isCollapsed && showSidebar,
      "w-full xl:w-[80%] md:w-[74%]": !isCollapsed && showSidebar,
      "w-full": !showSidebar,
    }
  );

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-gray-50">
      {showSidebar && (
        <Sidebar
          isCollapsed={isCollapsed}
          setIsCollapsed={onCollapse}
          isOpen={isOpen}
          setIsOpen={onOpen}
        />
      )}

      <div className={mainContentClasses}>
        {showNavbar && <MainNav onClick={() => onOpen(true)} />}

        <main
          role="main"
          className={clsx(
            "flex-1 overflow-y-auto bg-white",
            padded && "p-4",
            mainClassName
          )}
        >
          {children}
        </main>
      </div>
    </div>
  );
};

export default MainAppLayout;
