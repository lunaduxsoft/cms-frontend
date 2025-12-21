import { Menu, HelpCircle } from "lucide-react";
import React from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { AppDispatch, RootState } from "@/store/store";
import { useDispatch, useSelector } from "react-redux";
import { resetToNormal, setActiveView } from "@/store/sidebar/navigationSlice";
import { MdKeyboardBackspace } from "react-icons/md";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import usePageInfo from "../hooks/usePageInfo";
import { SmallText } from "@/components/ui/custom/typography";

interface MainNavProps {
  onClick?: () => void;
}

const MainNav: React.FC<MainNavProps> = ({ onClick }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const user = useSelector((state: RootState) => state.auth.user);
  const formName = useSelector((state: RootState) => state.navigation.formName);
  const {
    title,
    Icon,
    isDetailView,
    parentItem,
    detailTitle,
    isFormDetailsPage,
    parentPath,
  } = usePageInfo();

  const handleBack = () => {
    dispatch(resetToNormal());
    dispatch(setActiveView(0));
    if (isFormDetailsPage) {
      navigate(-1);
    } else {
      navigate(parentPath);
    }
  };

  const getGreeting = () => {
    const currentHour = new Date().getHours();
    if (currentHour < 12) return { greeting: "Good morning", emoji: "🌤️" };
    if (currentHour < 17) return { greeting: "Good afternoon", emoji: "🌞" };
    if (currentHour < 21) return { greeting: "Good evening", emoji: "🌆" };
    return { greeting: "Good night", emoji: "🌙" };
  };

  const renderTitle = () => {
    if (location.pathname === "/dashboard" || location.pathname === "/") {
      const { greeting, emoji } = getGreeting();
      return (
        <p className="capitalize">
          <span className="mr-1">{emoji}</span> {greeting},{" "}
          <span className="font-light">{user?.first_name || ""}!</span>
        </p>
      );
    }
    return (
      <div className="flex items-center capitalize">
        {Icon && React.createElement(Icon, { size: 18 })}
        <span className="ml-2">{title}</span>
      </div>
    );
  };

  if (isFormDetailsPage) {
    return (
      <div className="bg-white border-b border-slate-200 p-[20px] py-5 flex justify-between items-center w-full">
        <div className="flex gap-0 items-center font-medium">
          <span className="cursor-pointer mr-5" onClick={handleBack}>
            <MdKeyboardBackspace size={18} color="#5F6368" />
          </span>
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink onClick={handleBack} className="cursor-pointer">
                  Form & Fields
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage className="capitalize">
                  {formName}
                </BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </div>
        <div className="flex gap-2 text-sm items-center text-gray-600">
          <HelpCircle size={16} /> Help
        </div>
      </div>
    );
  }

  if (isDetailView && parentItem) {
    return (
      <div className="bg-white border-b border-slate-200 px-5 py-5 flex justify-between items-center w-full">
        <div className="flex gap-0 items-center font-medium">
          <span className="cursor-pointer mr-5" onClick={handleBack}>
            <MdKeyboardBackspace size={18} color="#5F6368" />
          </span>
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink onClick={handleBack} className="cursor-pointer">
                  {parentItem.name}
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage className="capitalize">
                  {detailTitle}
                </BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </div>
        <NavLink to="/help-support">
          <SmallText className="flex gap-2 items-center" variant="muted">
            <HelpCircle size={16} /> Help
          </SmallText>
        </NavLink>
      </div>
    );
  }

  return (
    <div className="bg-white border-b border-slate-200 px-6 py-5 flex justify-between items-center">
      <button className="md:hidden" onClick={onClick}>
        <Menu size={24} />
      </button>
      <div className="font-medium flex items-center">{renderTitle()}</div>
      <NavLink to="/help-support">
        <SmallText className="flex gap-2 items-center" variant="muted">
          <HelpCircle size={16} /> Help
        </SmallText>
      </NavLink>
    </div>
  );
};

export default MainNav;
