import { memo } from "react";
import { useNavigate } from "react-router-dom";
import ViewCaseMainNav from "@/layout/navigation/ViewCaseMainNav";
import { useGetOrganizationQuery } from "@/store/auth/organisationApiSlice";
import Logo from "@/assets/images/ws_logo.png";

const ViewCaseHeader = memo(() => {
  const navigate = useNavigate();
  const { data: organizationData } = useGetOrganizationQuery();
  const organizationLogo = organizationData?.data?.logo_url;
  const logoUrl =
    organizationLogo && organizationLogo.trim() !== ""
      ? organizationLogo
      : Logo;
  const defaultLogo = Logo;
  const handleLogoError = (
    e: React.SyntheticEvent<HTMLImageElement, Event>
  ) => {
    if (e.currentTarget.src !== defaultLogo) {
      e.currentTarget.onerror = null;
      e.currentTarget.src = defaultLogo;
    }
  };
  return (
    <div className="w-full border-b mb-2 flex">
      <div className="px-6 border-r w-[20%] flex justify-between items-center">
        <img
          src={logoUrl}
          alt="Logo"
          className="cursor-pointer w-[150px] max-h-[53px] md:w-[215px] object-contain"
          onClick={() => navigate("/dashboard")}
          onError={handleLogoError}
        />
      </div>

      <div className="w-[80%]">
        <ViewCaseMainNav />
      </div>
    </div>
  );
});

export default ViewCaseHeader;
