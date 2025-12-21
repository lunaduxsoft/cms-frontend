import React, { ReactNode } from "react";
import Logo from "../assets/images/ws_logo.png";
import VectorTwo from "./../assets/images/auth_vector_2.png";
import VectorOne from "./../assets/images/auth_vector_1.png";
import Whistle from "./../assets/images/whistle (1).png";
import { HiMiniUsers } from "react-icons/hi2";
import { getSubhost } from "@/utils/api-functions";
import APLogo from "../assets/images/apppg_logo.png";

interface AuthProps {
  children: ReactNode;
}

const AuthLayout: React.FC<AuthProps> = ({ children }) => {
  const subhost = getSubhost();

  const clientLogoMap: Record<string, string> = {
    asianpaints: APLogo,
    ppgasianpaints: APLogo,
  };

  const defaultLogo = Logo;

  const isAsianPaints =
    subhost === "asianpaints" || subhost === "ppgasianpaints";

  const logoWidthClass = isAsianPaints ? "w-[150px]" : "w-[250px]";
  const logoAltText = isAsianPaints
    ? "Asian Paints Logo"
    : "FraudSentinel Logo";

  const logoUrl = clientLogoMap[subhost] ?? defaultLogo;

  const handleLogoError = (
    e: React.SyntheticEvent<HTMLImageElement, Event>
  ) => {
    if (e.currentTarget.src !== Logo) {
      e.currentTarget.onerror = null;
      e.currentTarget.src = Logo;
    }
  };

  return (
    <div
      className="w-screen h-screen flex flex-col justify-between p-6 relative"
      data-sensitive
    >
      <div className="lg:block absolute bottom-20 left-0 w-1/3 lg:w-1/5 text-slate-300">
        <HiMiniUsers className="absolute  lg:top-35 left-20" size={50} />
        <img
          src={Whistle}
          alt="Whistle"
          className="w-[60px] absolute hidden lg:block lg:top-90 left-[230px] transform scale-x-[-1] -rotate-12"
        />
        <img
          src={Whistle}
          alt="Whistle"
          className="w-[30px] absolute -bottom-10 left-[130px] transform scale-x-[-1] -rotate-12"
        />
        <img
          src={Whistle}
          alt="Whistle"
          className="w-[30px] absolute top-0 left-[30px] transform scale-x-[-1] -rotate-12"
        />
        <img src={VectorOne} alt="Vector Image 1" className="w-full" />
      </div>
      <div className="lg:block absolute top-10 right-0 w-1/3 lg:w-1/5 text-slate-300">
        <HiMiniUsers className="absolute right-10 lg:right-20 text-2xl lg:text-5xl" />
        <img
          src={Whistle}
          alt="Whistle"
          className="w-[40px] lg:w-[60px] absolute top-20 lg:top-45 lg:right-[240px] transform rotate-12"
        />
        <img src={VectorTwo} alt="Vector Image 1" className="w-full" />
      </div>

      <div className="z-10">
        <img
          src={logoUrl}
          className={logoWidthClass}
          alt={logoAltText}
          onError={handleLogoError}
        />
      </div>
      <div className="w-11/12 md:w-1/2 lg:w-[370px] mx-auto z-10">
        {children}
      </div>
      <div></div>
    </div>
  );
};

export default AuthLayout;
