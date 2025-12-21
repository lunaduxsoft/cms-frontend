import { IconType } from "react-icons";
import { ForwardRefExoticComponent, RefAttributes } from "react";
import { LucideProps } from "lucide-react";

export type MenuIconType =
  | IconType
  | ForwardRefExoticComponent<
      Omit<LucideProps, "ref"> & RefAttributes<SVGSVGElement>
    >;

export interface MenuItem {
  name: string;
  icon: MenuIconType;
  href: string;
  count?: number | null;
  originKey?: string;
}

export interface MenuGroup {
  title: string;
  items: MenuItem[];
  collapsibleGroup: boolean;
}
