import React, { useMemo } from "react";
import { useLocation } from "react-router-dom";
import {
  menuGroup0,
  menuGroup1,
  menuGroup2,
} from "../sidebar/menu/data/menuData";
import {
  MdCallToAction,
  MdOutlineAccountCircle,
  MdOutlineNoAccounts,
  MdOutlineHistory,
} from "react-icons/md";
import { LucideUserCheck, LucideUserX } from "lucide-react";

const usePageInfo = () => {
  const location = useLocation();
  const { pathname, search } = location;

  const pageInfo = useMemo(() => {
    const caseMenuItems = [
      {
        name: "Awaiting My Action",
        icon: MdCallToAction,
        href: "/cases?type=AwaitingAction",
      },
      {
        name: "My Active Cases",
        icon: MdOutlineAccountCircle,
        href: "/cases?type=MyActive",
      },
      {
        name: "My Closed Cases",
        icon: MdOutlineNoAccounts,
        href: "/cases?type=MyClosed",
      },
      {
        name: "All Active Cases",
        icon: LucideUserCheck,
        href: "/cases?type=AllActive",
      },
      {
        name: "All Closed Cases",
        icon: LucideUserX,
        href: "/cases?type=AllClosed",
      },
    ];

    const menuItems = pathname.startsWith("/workspace-settings")
      ? menuGroup1
      : [...menuGroup0, ...menuGroup2];

    const allItems = [
      ...menuItems.flatMap((group) => group.items),
      ...caseMenuItems,
    ];

    if (pathname.includes("/teams/users/entity-mapping/")) {
      const parentPath = "/workspace-settings/teams/users";
      const parentItem = allItems.find((item) => item.href === parentPath);
      return {
        isDetailView: true,
        parentItem: parentItem,
        detailTitle: "Entity Mapping",
        parentPath: parentPath,
        title: parentItem?.name || "Users",
        Icon: parentItem?.icon,
        isFormDetailsPage: false,
      };
    }

    let title = "Dashboard";
    let Icon: React.ComponentType<{ size: number }> | undefined;

    if (pathname.startsWith("/cases")) {
      const typeParam = new URLSearchParams(search).get("type");
      const caseItem = allItems.find(
        (item) => item.href === `/cases?type=${typeParam}`
      );
      if (caseItem) {
        title = caseItem.name;
        Icon = caseItem.icon;
      }
    } else if (pathname.startsWith("/data/report-history")) {
      title = "Report History";
      Icon = MdOutlineHistory;
    } else {
      const matchedItem = allItems.find((item) => item.href === pathname);
      if (matchedItem) {
        title = matchedItem.name;
        Icon = matchedItem.icon;
      }
    }

    const isDetailView = pathname.split("/").length > 4;
    const parentPath = pathname.substring(0, pathname.lastIndexOf("/"));
    const parentItem = allItems.find((item) => item.href === parentPath);
    const detailTitle = pathname.split("/").pop()?.replace(/-/g, " ");
    const isFormDetailsPage = pathname.includes(
      "/workspace-settings/masters/forms/details"
    );

    return {
      title,
      Icon,
      isDetailView,
      parentItem,
      detailTitle,
      isFormDetailsPage,
      parentPath,
    };
  }, [pathname, search]);

  return pageInfo;
};

export default usePageInfo;
