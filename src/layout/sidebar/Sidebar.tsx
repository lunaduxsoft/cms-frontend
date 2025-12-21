import React, { useEffect, useState, useRef } from "react";
import Logo from "../../assets/images/ws_logo.png";
import FaviconLogo from "../../assets/images/ws_logo_favicon.png";
import {
  ChevronLeft,
  PanelLeftClose,
  PanelRightClose,
  Search,
  X,
} from "lucide-react";
import Profile from "./profile/Profile";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@/store/store";
import { setView } from "@/store/sidebar/sidebarSlice";
import Menu from "./menu/Menu";
import { useNavigate } from "react-router-dom";
import { menuGroup0, menuGroup1, menuGroup2 } from "./menu/data/menuData";
import clsx from "clsx";
import { useGetNoticeConfigQuery } from "@/store/workspace_settings/modules/noticesModuleApiSlice";
import { usePermissions } from "@/routes/context/PermissionContext";
import { routePermissions } from "@/routes/constants/permissionRouteMapping";
import { useGetNotificationsCountQuery } from "@/store/general/notificationsApiSlice";
import { useCountContext } from "@/contexts/CountContext";
import { usePersistentScroll } from "@/utils/shared.utils";
import { useGetOrganizationQuery } from "@/store/auth/organisationApiSlice";
import APLogo from "../../assets/images/apppg_logo2.png";
import { getSubhost } from "@/utils/api-functions";

const usePrevious = <T,>(value: T): T | undefined => {
  const ref = useRef<T | undefined>(undefined);
  useEffect(() => {
    ref.current = value;
  });
  return ref.current;
};

const getFilteredMenuGroups = (
  menuGroups: typeof menuGroup0,
  noticesEnabled?: boolean
) => {
  if (noticesEnabled) {
    return menuGroups;
  }
  return menuGroups
    .map((group) => {
      if (group.title === "Modules") {
        const filteredItems = group.items.filter(
          (item) => item.name !== "Notices"
        );
        if (filteredItems.length === 0) {
          return null;
        }
        return { ...group, items: filteredItems };
      }
      return group;
    })
    .filter(Boolean) as typeof menuGroup0;
};

const useSidebarMenu = () => {
  const { caseCount, requestCount } = useCountContext();
  const { data: notificationCount } = useGetNotificationsCountQuery(undefined, {
    pollingInterval: 0, // Disable polling
  });
  const notificationsCount = notificationCount?.data?.notReadCount || 0;
  const { data: noticeConfigData } = useGetNoticeConfigQuery();
  const noticesEnabled = noticeConfigData?.data?.is_enabled;
  const [searchQuery, setSearchQuery] = useState("");

  const { hasAnyPermission, hasPermission } = usePermissions();

  const filterByPermission = (menuGroups: typeof menuGroup0) => {
    return menuGroups
      .map((group) => {
        const filteredItems = group.items.filter((item) => {
          const path = item.href.split("?")[0];
          const queryParams = new URLSearchParams(item.href.split("?")[1]);
          const type = queryParams.get("type");
          const required = routePermissions[path];
          if (!required || required.length === 0) {
            return true;
          }
          if (path === "/cases" && type && typeof required === "object") {
            const requiredPermissionForType = required[type];
            if (!requiredPermissionForType) return false;

            const permissions = Array.isArray(requiredPermissionForType)
              ? requiredPermissionForType
              : [requiredPermissionForType];

            return hasPermission(permissions);
          }

          if (Array.isArray(required) || typeof required === "string") {
            return hasAnyPermission(
              Array.isArray(required) ? required : [required]
            );
          }
          return false;
        });
        return { ...group, items: filteredItems };
      })
      .filter((group) => group.items.length > 0);
  };

  const updatedMenuGroup0 = React.useMemo(() => {
    const processedGroup = menuGroup0.map((group) => {
      const updatedGroup = { ...group };

      if (group.title === "Case Management" && caseCount) {
        updatedGroup.items = group.items.map((item: any) => ({
          ...item,
          count: (caseCount as any)[item.href.split("=")[1]] ?? item.count,
        }));
      }
      if (group.title === "Request Management" && requestCount) {
        updatedGroup.items = group.items.map((item: any) => ({
          ...item,
          count: requestCount[item.originKey] ?? item.count,
        }));
      }

      updatedGroup.items = updatedGroup.items.map((item: any) => {
        if (item.name === "Notifications") {
          return {
            ...item,
            count: notificationsCount,
          };
        }
        return item;
      });

      return updatedGroup;
    });

    const noticeFilteredGroup = getFilteredMenuGroups(
      processedGroup,
      noticesEnabled
    );

    return filterByPermission(noticeFilteredGroup);
  }, [
    caseCount,
    noticesEnabled,
    notificationsCount,
    hasAnyPermission,
    requestCount,
  ]);

  const filteredMenuGroup1 = React.useMemo(() => {
    const permissionFilteredGroup = filterByPermission(menuGroup1);

    return permissionFilteredGroup
      .map((group) => ({
        ...group,
        items: group.items.filter((item: any) =>
          item.name.toLowerCase().includes(searchQuery.toLowerCase())
        ),
      }))
      .filter((group) => group.items.length > 0);
  }, [searchQuery, hasAnyPermission]);

  const filteredMenuGroup2 = React.useMemo(() => {
    const permissionFilteredGroup = filterByPermission(menuGroup2);

    return permissionFilteredGroup
      .map((group) => ({
        ...group,
        items: group.items.filter((item: any) =>
          item.name.toLowerCase().includes(searchQuery.toLowerCase())
        ),
      }))
      .filter((group) => group.items.length > 0);
  }, [searchQuery, hasAnyPermission]);

  return {
    searchQuery,
    setSearchQuery,
    updatedMenuGroup0,
    filteredMenuGroup1,
    filteredMenuGroup2,
  };
};

const SidebarView: React.FC<{
  isVisible: boolean;
  animationDirection: "left" | "right";
  shouldAnimate: boolean;
  children: React.ReactNode;
}> = ({ isVisible, animationDirection, shouldAnimate, children }) => {
  const viewClasses = clsx(
    "absolute top-0 left-0 w-full h-full flex flex-col",
    { "transition-transform duration-200 ease-in-out": shouldAnimate },
    {
      "translate-x-0": isVisible,
      "-translate-x-full": !isVisible && animationDirection === "left",
      "translate-x-full": !isVisible && animationDirection !== "left",
    }
  );
  return <div className={viewClasses}>{children}</div>;
};

interface SidebarProps {
  isCollapsed: boolean;
  setIsCollapsed: (collapsed: boolean) => void;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
}

const Sidebar: React.FC<SidebarProps> = ({
  isCollapsed,
  setIsCollapsed,
  isOpen,
  setIsOpen,
}) => {
  const subhost = getSubhost();
  const currentView = useSelector((state: RootState) => state.sidebar.view);
  const prevView = usePrevious(currentView);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [hasRendered, setHasRendered] = useState(false);
  const {
    searchQuery,
    setSearchQuery,
    updatedMenuGroup0,
    filteredMenuGroup1,
    filteredMenuGroup2,
  } = useSidebarMenu();

  const clientLogoMap: Record<string, string> = {
    asianpaints: APLogo,
    ppgasianpaints: APLogo,
  };

  const defaultLogo = isCollapsed ? FaviconLogo : Logo;
  const isAsianPaints = subhost === "ppgasianpaints";

  const { data: organizationData } = useGetOrganizationQuery();
  const organizationLogo = organizationData?.data?.logo_url;

  const logoUrl = clientLogoMap[subhost]
    ? clientLogoMap[subhost]
    : organizationLogo && organizationLogo.trim() !== ""
    ? organizationLogo
    : defaultLogo;

  const logoWidthClass = isAsianPaints
    ? "w-[150px] w-[150px] max-h-[53px] md:w-[275px]"
    : "w-[150px] max-h-[53px] md:w-[215px]";

  const handleLogoError = (
    e: React.SyntheticEvent<HTMLImageElement, Event>
  ) => {
    if (e.currentTarget.src !== defaultLogo) {
      e.currentTarget.onerror = null;
      e.currentTarget.src = defaultLogo;
    }
  };

  const view0ScrollRef = usePersistentScroll("sidebarScroll_0");
  const view1ScrollRef = usePersistentScroll("sidebarScroll_1");
  const view2ScrollRef = usePersistentScroll("sidebarScroll_2");

  useEffect(() => {
    const path = location.pathname;
    const isWorkspaceSettings = path.includes("/workspace-settings");
    const isUserSettings = path.includes("/settings");

    if (isWorkspaceSettings) {
      dispatch(setView(1));
    } else if (isUserSettings) {
      dispatch(setView(2));
    } else {
      dispatch(setView(0));
    }
    setHasRendered(true);
  }, [location.pathname, dispatch]);

  useEffect(() => {
    if (currentView === 1 && view1ScrollRef.current) {
      view1ScrollRef.current.scrollTop = 0;
    }
  }, [currentView]);

  const animationDirection = currentView > (prevView ?? -1) ? "right" : "left";

  const sidebarContainerClasses = clsx(
    "bg-[#F6F8FC] flex flex-col h-full border-r border-slate-200 fixed md:relative top-0 left-0 z-50 ease-in-out",
    { "transition-all duration-200": hasRendered },
    {
      "w-[100px] min-w-[100px]": isCollapsed,
      "w-[80%] md:w-[26%] xl:w-[20%]": !isCollapsed,
    },
    { "translate-x-0": isOpen, "-translate-x-full md:translate-x-0": !isOpen }
  );

  return (
    <div className={sidebarContainerClasses}>
      <div className="relative flex-1 overflow-hidden">
        <SidebarView
          isVisible={currentView === 0}
          animationDirection={animationDirection}
          shouldAnimate={hasRendered}
        >
          <div
            className={`text-2xl font-bold border-b border-slate-200 px-6 ${
              isCollapsed ? "py-[9.5px]" : "py-[5.5px]"
            } flex justify-between items-center max-h-10%`}
          >
            <img
              src={logoUrl}
              alt="FraudSentinel Logo"
              className={`cursor-pointer object-contain ${
                isCollapsed && "h-[45px]"
              } ${logoWidthClass}`}
              onClick={() => navigate("/dashboard")}
              onError={handleLogoError}
            />
            <button className="md:hidden" onClick={() => setIsOpen(false)}>
              <X size={24} />
            </button>
          </div>
          <Profile
            collapsed={isCollapsed}
            filteredWorkspaceMenu={filteredMenuGroup1}
            isAsianPaints={isAsianPaints}
          />
          <nav ref={view0ScrollRef} className="flex-1 px-6 overflow-y-auto">
            <Menu menuGroups={updatedMenuGroup0} collapsed={isCollapsed} />
          </nav>
        </SidebarView>

        <SidebarView
          isVisible={currentView === 1}
          animationDirection={animationDirection}
          shouldAnimate={hasRendered}
        >
          <div className="mb-6 border-b border-slate-200 p-[14px] px-6 py-[18px] flex justify-between items-center">
            <div
              className="w-7 h-7 rounded-full border border-slate-200 flex justify-center items-center cursor-pointer hover:bg-slate-100 transition-all duration-200 ease-in-out"
              onClick={() => {
                dispatch(setView(0));
                navigate("/dashboard");
              }}
            >
              <ChevronLeft size={18} />
            </div>
            {!isCollapsed && (
              <span className="font-medium">Workspace Settings</span>
            )}
            <span />
          </div>
          {!isCollapsed && (
            <div className="relative mb-4 mx-6">
              <Search
                className="absolute left-3 top-2.5 text-gray-400"
                size={16}
              />
              <input
                type="text"
                placeholder="Search Settings.."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 text-sm rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          )}
          <nav ref={view1ScrollRef} className="flex-1 px-6 overflow-y-auto">
            <Menu menuGroups={filteredMenuGroup1} collapsed={isCollapsed} />
          </nav>
        </SidebarView>
        <SidebarView
          isVisible={currentView === 2}
          animationDirection={animationDirection}
          shouldAnimate={hasRendered}
        >
          <div className="mb-6 border-b border-slate-200 p-[14px] px-6 py-[18px] flex justify-between items-center">
            <div
              className="w-7 h-7 rounded-full border border-slate-200 flex justify-center items-center cursor-pointer"
              onClick={() => {
                dispatch(setView(0));
                navigate("/dashboard");
              }}
            >
              <ChevronLeft size={18} />
            </div>
            {!isCollapsed && <span className="font-medium">Settings</span>}
            <span />
          </div>
          {!isCollapsed && (
            <div className="relative mb-4 mx-6">
              <Search
                className="absolute left-3 top-2.5 text-gray-400"
                size={16}
              />
              <input
                type="text"
                placeholder="Search Settings.."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 text-sm rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          )}
          <nav ref={view2ScrollRef} className="flex-1 px-6 overflow-y-auto">
            <Menu menuGroups={filteredMenuGroup2} collapsed={isCollapsed} />
          </nav>
        </SidebarView>
      </div>

      <div
        className="hidden border-t p-4 py-[20px] px-6 md:flex justify-end border-slate-200 text-slate-500 cursor-pointer"
        onClick={() => setIsCollapsed(!isCollapsed)}
      >
        <button
          aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {isCollapsed ? (
            <PanelRightClose size={20} />
          ) : (
            <PanelLeftClose size={20} />
          )}
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
