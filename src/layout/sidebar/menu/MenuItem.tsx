import React, {
  useState,
  useMemo,
  useEffect,
  useCallback,
  ReactNode,
} from "react";
import ReactDOM from "react-dom";
import { ChevronDown, ChevronRight, ChevronUp, LucideIcon } from "lucide-react";
import { NavLink } from "react-router-dom";
import { IconBaseProps } from "react-icons/lib";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Paragraph } from "@/components/ui/custom/typography";

type IconProp = LucideIcon | React.ComponentType<IconBaseProps>;

interface SubmenuItem {
  name: string;
  icon?: IconProp;
  onClick?: () => void;
  href?: string;
  count?: number | null;
  originKey?: string;
}

export interface MenuItemProps {
  name: string;
  icon?: IconProp;
  onClick?: () => void;
  collapsed?: boolean;
  href?: string;
  count?: number | null;
  submenu?: SubmenuItem[];
  originKey?: string;
}

const MenuItem: React.FC<MenuItemProps> = ({
  name,
  icon: IconComponent,
  onClick,
  href,
  submenu,
  count,
  collapsed,
  originKey,
}) => {
  const [isSubmenuOpen, setIsSubmenuOpen] = useState(false);
  const [hoveredInfo, setHoveredInfo] = useState<{
    top: number;
    left: number;
    content: ReactNode;
  } | null>(null);

  const handleMouseEnter = (
    event: React.MouseEvent<HTMLElement>,
    content: ReactNode
  ) => {
    if (collapsed) {
      const rect = event.currentTarget.getBoundingClientRect();
      setHoveredInfo({
        top: rect.top + rect.height / 2,
        left: rect.right + 12,
        content: content,
      });
    }
  };

  const handleMouseLeave = () => {
    setHoveredInfo(null);
  };

  const isLinkActive = useCallback(
    (targetHref: string | undefined): boolean => {
      if (!targetHref) return false;

      const currentPath = location.pathname;
      const searchParams = new URLSearchParams(location.search);
      const origin = searchParams.get("origin");

      if (
        (currentPath.startsWith("/case-management/view") ||
          currentPath.startsWith("/request-management/view")) &&
        origin &&
        originKey &&
        originKey.toLowerCase() === origin.toLowerCase()
      ) {
        return true;
      }

      const [targetPath, targetSearch = ""] = targetHref.split("?");
      const currentSearch = location.search.replace(/^\?/, "");

      if (targetSearch) {
        return currentPath === targetPath && currentSearch === targetSearch;
      }

      return (
        currentPath === targetPath || currentPath.startsWith(`${targetPath}/`)
      );
    },
    [location]
  );

  const isAnySubmenuItemActive = useMemo(() => {
    if (!submenu) return false;
    return submenu.some((item) => isLinkActive(item.href));
  }, [submenu, isLinkActive]);

  useEffect(() => {
    if (submenu && isAnySubmenuItemActive && !isSubmenuOpen && !collapsed) {
      setIsSubmenuOpen(true);
    }
    if (collapsed && isSubmenuOpen) {
      setIsSubmenuOpen(false);
    }
  }, [submenu, isAnySubmenuItemActive, isSubmenuOpen, collapsed]);

  const handleClick = (event: React.MouseEvent) => {
    if (submenu && !collapsed) {
      event.preventDefault();
      setIsSubmenuOpen(!isSubmenuOpen);
    }
    if (onClick) {
      onClick();
    }
  };

  const commonClasses =
    "text-[#202124] flex items-center px-3 py-1.5 text-sm rounded-md cursor-pointer transition-colors duration-200";
  const activeClasses = "text-[#011E34] bg-[#D4E4FC] font-medium";
  const defaultClasses = "hover:text-primary";

  const renderIcon = (IconC: IconProp | undefined, size: number) => {
    if (IconC) {
      return (
        <IconC size={size} className={cn("mr-2", collapsed ? "mr-0" : "")} />
      );
    }
    return null;
  };

  return (
    <>
      <li
        className="relative"
        onMouseEnter={(e) => handleMouseEnter(e, name)}
        onMouseLeave={handleMouseLeave}
      >
        {href ? (
          <NavLink
            to={href}
            className={cn(
              "group",
              commonClasses,
              isLinkActive(href) || isAnySubmenuItemActive
                ? activeClasses
                : defaultClasses,
              collapsed ? "justify-center my-1" : "justify-between",
              { "pointer-events-none": submenu && !collapsed }
            )}
            onClick={handleClick}
            tabIndex={submenu && !collapsed ? -1 : 0}
          >
            <div
              className={cn("flex items-center justify-between", {
                "w-full": !collapsed && !submenu,
              })}
            >
              <div className="flex items-center">
                {renderIcon(IconComponent, collapsed ? 18 : 16)}
                <Paragraph
                  variant={isLinkActive(href) ? "primary" : "default"}
                  className={`group-hover:text-primary ${
                    isLinkActive(href) ? "text-[#011E34]" : ""
                  }`}
                >
                  {!collapsed && name}
                </Paragraph>
              </div>
              {!collapsed &&
                count !== null &&
                count !== undefined &&
                count >= 0 && (
                  <Badge
                    variant={isLinkActive(href) ? "borderless" : "secondary"}
                    className={cn(
                      "",
                      isLinkActive(href)
                        ? "text-[#011E34] font-medium"
                        : "font-light"
                    )}
                  >
                    {count}
                  </Badge>
                )}
            </div>
            {submenu &&
              !collapsed &&
              (isSubmenuOpen ? (
                <ChevronUp size={16} />
              ) : (
                <ChevronDown size={16} />
              ))}
          </NavLink>
        ) : (
          <div
            onClick={handleClick}
            className={cn(
              commonClasses,
              isAnySubmenuItemActive ? activeClasses : defaultClasses,
              collapsed ? "justify-center" : "justify-between"
            )}
          >
            <div
              className={cn("flex items-center", {
                "w-full": !collapsed && !submenu,
              })}
            >
              {renderIcon(IconComponent, collapsed ? 16 : 18)}
              {!collapsed && name}
            </div>
            {submenu &&
              !collapsed &&
              (isSubmenuOpen ? (
                <ChevronUp size={16} />
              ) : (
                <ChevronDown size={16} />
              ))}
          </div>
        )}

        {submenu && isSubmenuOpen && (
          <ul
            className={cn(
              "pl-2 mt-2",
              collapsed ? "ml-1" : "ml-2",
              "border-l-2 border-slate-300"
            )}
          >
            {submenu.map((item, index) => (
              <li
                key={index}
                className="relative"
                onMouseEnter={(e) =>
                  handleMouseEnter(
                    e,
                    <>
                      {name} <ChevronRight size={12} /> {item.name}
                    </>
                  )
                }
                onMouseLeave={handleMouseLeave}
              >
                {item.href ? (
                  <NavLink
                    to={item.href}
                    className={() =>
                      cn(
                        "flex items-center p-2 text-sm rounded-lg cursor-pointer",
                        isLinkActive(item.href)
                          ? activeClasses
                          : defaultClasses,
                        collapsed ? "ml-1 py-2" : "hover:text-slate-900"
                      )
                    }
                    onClick={item.onClick}
                  >
                    {renderIcon(item.icon, collapsed ? 16 : 18)}
                    {!collapsed && item.name}
                  </NavLink>
                ) : (
                  <div
                    onClick={item.onClick}
                    className={cn(
                      "flex items-center p-2 text-sm rounded-lg cursor-pointer",
                      defaultClasses,
                      collapsed ? "ml-1 py-2" : "hover:text-slate-900"
                    )}
                  >
                    {renderIcon(item.icon, collapsed ? 16 : 18)}
                    {!collapsed && item.name}
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </li>
      {hoveredInfo &&
        ReactDOM.createPortal(
          <div
            style={{ top: hoveredInfo.top, left: hoveredInfo.left }}
            className="fixed -translate-y-1/2 z-[999]"
          >
            <div className="relative bg-gray-800 text-white text-xs px-2 py-1 rounded shadow-md whitespace-nowrap flex items-center gap-1">
              <div className="absolute top-1/2 -translate-y-1/2 right-full w-0 h-0 border-y-4 border-y-transparent border-r-4 border-r-gray-800"></div>
              {hoveredInfo.content}
            </div>
          </div>,
          document.body
        )}
    </>
  );
};

export default MenuItem;
