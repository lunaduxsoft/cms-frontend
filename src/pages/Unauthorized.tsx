import React from "react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { H1, Paragraph, SmallText } from "@/components/ui/custom/typography";
import AuthLayout from "@/layout/AuthLayout";
import { GoGraph } from "react-icons/go";

const Unauthorized: React.FC = () => {
  const navigate = useNavigate();

  return (
    <AuthLayout>
      <div className="relative flex flex-col items-center justify-center flex-1 text-center px-4">
        <H1 variant="error" className="mb-2">
          403
        </H1>
        <Paragraph>Unauthorized Access</Paragraph>
        <SmallText variant="muted">
          Contact your administrator for permissions.
        </SmallText>

        <div className="mt-8 flex items-center gap-4">
          <Button
            variant="outline"
            className="flex items-center gap-2"
            onClick={() => navigate("/dashboard")}
          >
            <GoGraph className="w-4 h-4" /> Dashboard
          </Button>
        </div>
      </div>
    </AuthLayout>
  );
};

export default Unauthorized;
