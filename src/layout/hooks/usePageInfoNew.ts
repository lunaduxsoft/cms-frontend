// src/hooks/useCaseHeaderInfo.ts

import { useLocation } from "react-router-dom";
import { useMemo } from "react";
import {
  MdCallToAction,
  MdOutlineAccountCircle,
  MdOutlineNoAccounts,
} from "react-icons/md";
import { LucideUserCheck, LucideUserX } from "lucide-react";

const caseMenuItems = [
  {
    name: "Awaiting My Action",
    icon: MdCallToAction,
    type: "AwaitingAction",
  },
  {
    name: "My Active Cases",
    icon: MdOutlineAccountCircle,
    type: "MyActive",
  },
  {
    name: "My Closed Cases",
    icon: MdOutlineNoAccounts,
    type: "MyClosed",
  },
  {
    name: "All Active Cases",
    icon: LucideUserCheck,
    type: "AllActive",
  },
  {
    name: "All Closed Cases",
    icon: LucideUserX,
    type: "AllClosed",
  },
];

const usePageInfoNew = () => {
  const location = useLocation();
  const { pathname, search } = location;

  return useMemo(() => {
    if (!pathname.startsWith("/case-management/view-new")) {
      return { title: "Case", Icon: undefined };
    }

    const params = new URLSearchParams(search);

    const origin = params.get("origin");
    if (origin) {
      const match = caseMenuItems.find((item) => item.type === origin);
      if (match) {
        return {
          title: match.name,
          Icon: match.icon,
        };
      }
    }

    const typeParam = params.get("type");
    if (typeParam) {
      const match = caseMenuItems.find((item) => item.type === typeParam);
      if (match) {
        return {
          title: match.name,
          Icon: match.icon,
        };
      }
    }

    return {
      title: "Case Details",
      Icon: undefined,
    };
  }, [pathname, search]);
};

export default usePageInfoNew;
