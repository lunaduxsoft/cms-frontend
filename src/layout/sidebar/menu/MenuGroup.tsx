import { useState, useEffect } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import MenuItem, { MenuItemProps } from "./MenuItem";
import { ExtraSmallText } from "@/components/ui/custom/typography";
import clsx from "clsx";
import { motion, AnimatePresence } from "framer-motion";

interface MenuGroupProps {
  title: string;
  collapsed?: boolean;
  items: MenuItemProps[];
  collapsibleGroup?: boolean;
}

const MenuGroup: React.FC<MenuGroupProps> = ({
  title,
  items,
  collapsed = false,
  collapsibleGroup = true,
}) => {
  const [isOpen, setIsOpen] = useState(true);

  useEffect(() => {
    if (collapsed) {
      setIsOpen(true);
    }
  }, [collapsed]);

  const handleToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!collapsed && collapsibleGroup) {
      setIsOpen((prev) => !prev);
    }
  };

  const truncateTitle = (title: string, charLimit: number = 4): string => {
    if (!title) return "";
    return title.length > charLimit ? title.slice(0, charLimit) + "..." : title;
  };

  return (
    <div className="mb-4">
      <button
        className={clsx(
          "flex items-center w-full justify-between text-muted-new capitalize mb-2 select-none group",
          collapsed
            ? "text-xs gap-1 cursor-default"
            : "text-sm px-[2px] gap-2 cursor-pointer"
        )}
        onClick={handleToggle}
        aria-label={isOpen ? "Collapse group" : "Expand group"}
      >
        <div
          className={`flex items-center gap-1  ${
            collapsed ? "justify-center flex-1" : ""
          }`}
        >
          <ExtraSmallText variant="muted" className="group-hover:text-gray-800">
            {collapsed ? truncateTitle(title) : title}
          </ExtraSmallText>
        </div>

        {!collapsed && collapsibleGroup && (
          <div className="text-slate-500 hover:text-slate-700 p-1 rounded transition-transform duration-200">
            {isOpen ? (
              <ChevronDown size={14} strokeWidth={2} />
            ) : (
              <ChevronRight size={14} strokeWidth={2} />
            )}
          </div>
        )}
      </button>

      <AnimatePresence>
        {(!collapsibleGroup || isOpen) && (
          <motion.ul
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{
              duration: 0.3,
              ease: "easeInOut",
              opacity: { duration: 0.2 },
              height: { duration: 0.3 },
            }}
            className={clsx(collapsed ? "" : "pl-2")}
          >
            {items.map((item, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{
                  duration: 0.2,
                  delay: index * 0.05,
                  ease: "easeOut",
                }}
              >
                <MenuItem
                  name={item.name}
                  icon={item.icon}
                  onClick={item.onClick}
                  href={item.href}
                  submenu={item.submenu}
                  collapsed={collapsed}
                  count={item.count}
                  originKey={item.originKey}
                />
              </motion.div>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
};

export default MenuGroup;
