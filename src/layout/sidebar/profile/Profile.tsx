import { Card, CardContent } from "@/components/ui/card";
import { useGetOrganizationQuery } from "@/store/auth/organisationApiSlice";
import { setView } from "@/store/sidebar/sidebarSlice";
import { AppDispatch, RootState } from "@/store/store";
import {
  BellDot,
  ChevronDown,
  ChevronUp,
  CircleUserRound,
  HelpCircle,
  LogOut,
  LucideIcon,
  Settings,
} from "lucide-react";
import React, { useState, useRef, RefObject, useMemo, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { NavLink, useNavigate } from "react-router-dom";
import { useClickOutside } from "@/layout/hooks/useClickOutside";
import Portal from "@/components/ui/custom/portal";
import { usePermissions } from "@/routes/context/PermissionContext";
import { menuGroup1 } from "../menu/data/menuData";
import { routePermissions } from "@/routes/constants/permissionRouteMapping";
import { menuGroup1 as menuGroup1Type } from "../menu/data/menuData";
import useLogout from "@/features/auth/hooks/useLogout";
import { fetchUser } from "@/store/auth/authSlice";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { motion, AnimatePresence } from "framer-motion";
import { truncateString } from "@/utils/string.utils";
import { Paragraph, SmallText } from "@/components/ui/custom/typography";

interface MenuItemData {
  name: string;
  icon: LucideIcon;
  onClick?: () => void;
  href?: string;
}

interface ProfileProps {
  collapsed: boolean;
  filteredWorkspaceMenu: typeof menuGroup1Type;
  isAsianPaints?: boolean;
}

const Profile: React.FC<ProfileProps> = ({
  collapsed,
  filteredWorkspaceMenu,
  isAsianPaints,
}) => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [menuPosition, setMenuPosition] = useState({ top: 0, left: 0 });
  const { handleLogout } = useLogout();

  const triggerRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  const { hasAnyPermission } = usePermissions();

  useClickOutside(
    [triggerRef as RefObject<HTMLElement>, cardRef as RefObject<HTMLElement>],
    () => setIsMenuOpen(false)
  );

  const user = useSelector((state: RootState) => state.auth.user);
  useEffect(() => {
    if (!user) {
      dispatch(fetchUser());
    }
  }, [dispatch, user]);
  const { data: organizationData } = useGetOrganizationQuery();
  const firstAccessibleWorkspaceLink = useMemo(() => {
    if (filteredWorkspaceMenu && filteredWorkspaceMenu[0]?.items?.[0]) {
      return filteredWorkspaceMenu[0].items[0].href;
    }
    return "/";
  }, [filteredWorkspaceMenu]);

  const canAccessWorkspaceSettings = useMemo(() => {
    const workspacePermissions = menuGroup1
      .flatMap((group) =>
        group.items.map((item) => routePermissions[item.href] || [])
      )
      .flat();

    return hasAnyPermission(workspacePermissions);
  }, [hasAnyPermission]);

  const handleNavigateToMyAccount = () => {
    dispatch(setView(2));
    navigate("/settings/my-account");
    setIsMenuOpen(false);
  };

  const handleViewChange = (view: number) => {
    dispatch(setView(view));
    setIsMenuOpen(false);
    window.scrollTo(0, 0);
  };

  const handleToggleMenu = () => {
    if (triggerRef.current) {
      const rect = triggerRef.current.getBoundingClientRect();
      setMenuPosition({
        top: rect.top,
        left: rect.left,
      });
    }
    setIsMenuOpen(!isMenuOpen);
  };

  let companyName = organizationData?.data?.name || "Sentinel Group";

  if (isAsianPaints) {
    companyName = "PPG Asian Paints Private Limited";
  }
  const userName = user ? `${user.first_name} ${user.last_name}` : "...";

  const menuGroups: MenuItemData[][] = [
    [
      {
        name: "My Account",
        icon: CircleUserRound,
        href: "/settings/my-account",
        onClick: handleNavigateToMyAccount,
      },
      { name: "My Notification Settings", icon: BellDot, href: "#" },
    ],
    ...(canAccessWorkspaceSettings
      ? [
          [
            {
              name: "Workspace Settings",
              icon: Settings,
              href: firstAccessibleWorkspaceLink,
              onClick: () => handleViewChange(1),
            },
          ],
        ]
      : []),
    [
      { name: "Help and Support", icon: HelpCircle, href: "/help-support" },
      { name: "Sign Out", icon: LogOut, onClick: handleLogout },
    ],
  ];

  // Animation variants for the dropdown menu
  const menuVariants = {
    hidden: {
      opacity: 0,
      scale: 0.95,
      y: -10,
    },
    visible: {
      opacity: 1,
      scale: 1,
      y: 0,
    },
    exit: {
      opacity: 0,
      scale: 0.95,
      y: -10,
    },
  };
  const initials = companyName
    ? companyName
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "?";
  return (
    <>
      <div ref={triggerRef} className="relative px-6 border-b mb-4">
        <div
          className="py-1.5 border-slate-200 cursor-pointer"
          onClick={handleToggleMenu}
        >
          {collapsed ? (
            <div className="flex justify-center items-center py-1">
              <Avatar className="w-8 h-8 border border-slate-300">
                <AvatarImage src="" alt={companyName} />
                <AvatarFallback className="bg-gray-400 text-white">
                  {initials}
                </AvatarFallback>
              </Avatar>
            </div>
          ) : (
            <>
              <div className="flex justify-between items-center">
                <Paragraph>{truncateString(companyName, 28)}</Paragraph>
                <span className="text-slate-500">
                  {isMenuOpen ? (
                    <ChevronUp size={18} />
                  ) : (
                    <ChevronDown size={18} />
                  )}
                </span>
              </div>
              <SmallText variant="muted" className="capitalize">
                {userName}
              </SmallText>
            </>
          )}
        </div>
      </div>

      <Portal>
        <AnimatePresence>
          {isMenuOpen && (
            <motion.div
              ref={cardRef}
              className="fixed z-50 w-[250px] origin-top-left mx-5 my-1"
              style={{
                top: `${menuPosition.top}px`,
                left: `${menuPosition.left}px`,
              }}
              variants={menuVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              transition={{
                duration: 0.2,
                ease: [0.4, 0, 0.2, 1],
              }}
            >
              <Card>
                <CardContent className="px-5 py-4 z-10">
                  <div
                    className="pb-3 mb-2 border-b border-slate-200 cursor-pointer"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    <div className="flex justify-between items-center font-medium">
                      {companyName}
                      <span className="text-slate-500">
                        <ChevronUp size={18} />
                      </span>
                    </div>
                    <span className="text-sm text-slate-500 capitalize">
                      {userName.toLowerCase()}
                    </span>
                  </div>
                  <nav>
                    {menuGroups.map((group, groupIndex) => (
                      <ul
                        key={groupIndex}
                        className="border-b last:border-b-0 border-slate-200 py-1.5"
                      >
                        {group.map((item) => {
                          const content = (
                            <>
                              <item.icon size={16} />
                              <span>{item.name}</span>
                            </>
                          );
                          return (
                            <li
                              key={item.name}
                              className="text-sm  py-2 text-slate-800 hover:text-primary transition-colors"
                            >
                              {item.href ? (
                                <NavLink
                                  to={item.href}
                                  onClick={() => {
                                    if (item.onClick) item.onClick();
                                    else setIsMenuOpen(false);
                                  }}
                                  className="flex items-center gap-2 w-full"
                                >
                                  {content}
                                </NavLink>
                              ) : (
                                <div
                                  onClick={item.onClick}
                                  className="flex items-center gap-2 w-full cursor-pointer"
                                >
                                  {content}
                                </div>
                              )}
                            </li>
                          );
                        })}
                      </ul>
                    ))}
                  </nav>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>
      </Portal>
    </>
  );
};

export default Profile;
