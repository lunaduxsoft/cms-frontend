import React, { useState, useEffect } from "react";
import { useForm, SubmitHandler } from "react-hook-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { MoveLeft, Loader2 } from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { postRequest, getRequest } from "@/utils/api-functions";
import { handleError } from "@/utils/shared.utils";
import { PasswordInput } from "@/components/ui/custom/password-input";
import { H3, SmallText } from "@/components/ui/custom/typography";
import AuthLayout from "@/layout/AuthLayout";
import { toastApi } from "@/components/toast/ToastProvider";

type FormData = {
  password: string;
  confirmPassword: string;
};

const ResetPassword: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [isValidating, setIsValidating] = useState<boolean>(true);
  const [isValidToken, setIsValidToken] = useState<boolean>(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    mode: "onBlur",
  });

  useEffect(() => {
    const tokenFromUrl = searchParams.get("token");
    setToken(tokenFromUrl);

    if (!tokenFromUrl) {
      setValidationError("Invalid or missing reset link parameters.");
      setIsValidToken(false);
      setIsValidating(false);
      return;
    }

    const validateToken = async () => {
      setIsValidating(true);
      setValidationError(null);
      try {
        const res = await getRequest(
          `/authentication/reset-password?token=${tokenFromUrl}`
        );
        setIsValidToken(true);
        setUserId(res.data.data);
      } catch (err: any) {
        handleError(err);
        setValidationError(
          "Invalid or expired reset link. Please request a new one."
        );
        setIsValidToken(false);
      } finally {
        setIsValidating(false);
      }
    };

    validateToken();
  }, [searchParams]);

  const onSubmit: SubmitHandler<FormData> = async (data) => {
    if (!token || !userId) {
      toastApi.warning("Cannot reset password. Invalid link parameters.");
      return;
    }

    try {
      const response = await postRequest(
        `/authentication/reset-password?id=${userId}`,
        {
          newPassword: data.password,
        }
      );

      if (response.success) {
        toastApi.success(
          response.data?.message || "Password reset successfully!"
        );
        reset();
        setTimeout(() => navigate("/login"), 1500);
      } else {
        toastApi.warning(
          response.error?.message || "Failed to reset password."
        );
      }
    } catch (err: any) {
      handleError(err);
    }
  };

  const renderContent = () => {
    if (isValidating) {
      return (
        <div className="flex justify-center items-center h-40">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <span className="ml-2">Validating link...</span>
        </div>
      );
    }

    if (!isValidToken || validationError) {
      return (
        <div className="text-center space-y-4">
          <p className="text-red-600 text-sm">
            {validationError || "This link is invalid or has expired."}
          </p>
          <div className="flex justify-center gap-4 items-center">
            <Button
              onClick={() => navigate("/forgot-password")}
              variant="outline"
            >
              Request New Link
            </Button>
            <Button onClick={() => navigate("/login")}>Back to Login</Button>
          </div>
        </div>
      );
    }

    return (
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="mb-5">
          <Label htmlFor="password" className="font-normal">
            New Password <span className="text-red-500">*</span>
          </Label>
          <PasswordInput
            id="password"
            placeholder="Enter New Password (min. 8 characters)"
            className="mt-1"
            disabled={isSubmitting}
            {...register("password", {
              required: "Please enter your new password.",
              minLength: {
                value: 8,
                message: "Password must be at least 8 characters long.",
              },
            })}
          />
          {errors.password && (
            <SmallText className="text-red-500 mt-1">
              {errors.password.message}
            </SmallText>
          )}
        </div>
        <div className="mb-5">
          <Label htmlFor="confirmPassword" className="font-normal">
            Confirm New Password <span className="text-red-500">*</span>
          </Label>
          <PasswordInput
            id="confirmPassword"
            placeholder="Confirm New Password"
            className="mt-1"
            disabled={isSubmitting}
            {...register("confirmPassword", {
              required: "Please confirm your new password.",
              validate: (value) =>
                value === watch("password") || "The passwords do not match.",
            })}
          />
          {errors.confirmPassword && (
            <SmallText className="text-red-500 mt-1">
              {errors.confirmPassword.message}
            </SmallText>
          )}
        </div>
        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Resetting...
            </>
          ) : (
            "Reset Password"
          )}
        </Button>
      </form>
    );
  };

  return (
    <AuthLayout>
      <Card className="min-h-[350px] w-full max-w-md flex flex-col">
        <CardHeader>
          {!isValidating && isValidToken && (
            <div
              className="text-primary flex items-center gap-2 mb-5 cursor-pointer hover:underline text-sm"
              onClick={() => (!isSubmitting ? navigate("/login") : undefined)}
              style={{ pointerEvents: isSubmitting ? "none" : "auto" }}
            >
              <MoveLeft size={16} /> Back to Login
            </div>
          )}
          {isValidToken && (
            <div>
              <CardTitle>
                <H3>Set New Password</H3>
              </CardTitle>
              <SmallText variant="muted">
                {isValidating
                  ? "Please wait while we verify your link..."
                  : !isValidToken || validationError
                  ? "Link validation failed."
                  : "Enter and confirm your new password."}
              </SmallText>
            </div>
          )}
        </CardHeader>
        <CardContent className="flex-grow flex flex-col justify-center">
          {renderContent()}
        </CardContent>
      </Card>
    </AuthLayout>
  );
};

export default ResetPassword;
