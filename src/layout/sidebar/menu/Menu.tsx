import { LucideIcon } from "lucide-react";
import MenuGroup from "./MenuGroup";
import { IconBaseProps } from "react-icons/lib";

type IconProp = LucideIcon | React.ComponentType<IconBaseProps>;

interface MenuItemData {
  name: string;
  icon?: IconProp;
  onClick?: () => void;
  href?: string;
  count?: number | null;
  submenu?: MenuItemData[];
  collapsed?: boolean;
}

interface MenuProps {
  menuGroups: {
    title: string;
    items: MenuItemData[];
    collapsibleGroup: boolean;
  }[];
  collapsed: boolean;
}

const Menu: React.FC<MenuProps> = ({ menuGroups, collapsed }) => {
  return (
    <div>
      {menuGroups.map((group, index) => (
        <MenuGroup
          key={index}
          title={group.title}
          items={group.items}
          collapsed={collapsed}
          collapsibleGroup={group.collapsibleGroup}
        />
      ))}
    </div>
  );
};

export default Menu;
