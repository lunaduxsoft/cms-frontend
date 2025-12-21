import React from "react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { H1, Paragraph, SmallText } from "@/components/ui/custom/typography";
import AuthLayout from "@/layout/AuthLayout";
import { ShieldAlert, Unlock } from "lucide-react";

const SessionTimeOut: React.FC = () => {
  const navigate = useNavigate();
  const handleLoginRedirect = () => {
    const lastUrl = localStorage.getItem("lastVisitedUrl") || "/";
    navigate("/login?redirectTo=" + encodeURIComponent(lastUrl));
  };
  return (
    <AuthLayout>
      <div className="relative flex flex-col items-center justify-center flex-1 text-center px-4">
        <div className="mx-auto flex items-center justify-center w-16 h-16 rounded-full bg-red-100 text-red-600 mb-6">
          <ShieldAlert className="w-8 h-8" />
        </div>

        <H1 variant="error" className="mb-2">
          Session Expired
        </H1>

        <Paragraph>Your session has timed out.</Paragraph>
        <SmallText variant="muted">Please log in again to continue.</SmallText>

        <div className="mt-8 flex items-center gap-4">
          <Button onClick={handleLoginRedirect}>
            Login Again <Unlock />
          </Button>
        </div>
      </div>
    </AuthLayout>
  );
};

export default SessionTimeOut;
