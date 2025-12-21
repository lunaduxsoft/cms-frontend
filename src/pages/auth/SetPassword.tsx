import React, { useState, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useForm } from "react-hook-form";
import { getRequest, postRequest } from "@/utils/api-functions";
import AuthLayout from "@/layout/AuthLayout";
import { handleError } from "@/utils/shared.utils";
import { PasswordInput } from "@/components/ui/custom/password-input";
import { H3, SmallText } from "@/components/ui/custom/typography";
import { toastApi } from "@/components/toast/ToastProvider";

/**
 * SetPassword Component
 * Renders a form to set a new password using a token from the URL.
 * @returns {JSX.Element} SetPassword component
 */

const SetPassword: React.FC = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  const [id, setId] = useState<string | null>(null);
  const navigate = useNavigate();
  const [isLinkValid, setIsLinkValid] = useState<boolean>(true);

  /**
   * Validates the invite token by making a GET request to the server.
   * Sets the link validity state based on the server response.
   * Displays a warning toast if the link is invalid or expired.
   * @async
   * @function
   */

  const validateInvite = async () => {
    try {
      const response = await getRequest(
        `/set-password/validate?token=${token}`
      );
      if (response.success) {
        setIsLinkValid(true);
        setId(response?.data.data);
      } else {
        setIsLinkValid(false);
        toastApi.warning(
          response?.data?.message ||
            "Invalid or expired link. Please try again."
        );
      }
    } catch (error) {
      handleError(error);
    }
  };
  useEffect(() => {
    if (token) {
      validateInvite();
    }
  }, [token]);
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm();

  /**
   * Handles form submission to set a new password.
   * Validates that the password and confirmPassword fields match.
   * Makes a POST request to set the new password using the token and user ID.
   * Displays success or error toasts based on the server response.
   * Redirects to the login page upon successful password set.
   * @async
   * @function
   * @param data - Form data containing password and confirmPassword fields.
   * @returns
   */

  const onSubmit = async (data: any) => {
    if (data.password !== data.confirmPassword) {
      toastApi.warning("Passwords do not match!");
      return;
    }
    try {
      const response = await postRequest(
        `/set-password?token=${token}&id=${id}`,
        { password: data.password }
      );

      if (response.success) {
        toastApi.success(
          response?.data?.message || "Password Set Successfully"
        );
        navigate("/login");
      } else {
        toastApi.error(
          response?.data?.message || "Failed to set password. Please try again."
        );
      }
    } catch (error: any) {
      handleError(error);
    }
  };

  return (
    <AuthLayout>
      <Card className="h-auto">
        <CardHeader>
          <CardTitle>
            <H3>Set Password</H3>
          </CardTitle>
          {isLinkValid && (
            <SmallText variant="muted">
              Enter Password and Confirm Password
            </SmallText>
          )}
        </CardHeader>
        <CardContent>
          {isLinkValid && (
            <form onSubmit={handleSubmit(onSubmit)}>
              <div className="mb-5">
                <Label>
                  Password <span className="text-red-500">*</span>
                </Label>
                <PasswordInput
                  placeholder="Enter password"
                  {...register("password", {
                    required: "Password is required",
                    minLength: { value: 6, message: "At least 6 characters" },
                  })}
                />
                {errors.password?.message && (
                  <p className="text-red-500 text-sm">
                    {String(errors.password.message)}
                  </p>
                )}
              </div>
              <div className="mb-5">
                <Label>
                  Confirm Password <span className="text-red-500">*</span>
                </Label>
                <PasswordInput
                  placeholder="Enter password"
                  {...register("confirmPassword", {
                    required: "Please confirm your password",
                    validate: (value) =>
                      value === watch("password") || "Passwords do not match",
                  })}
                />
                {errors.confirmPassword?.message && (
                  <p className="text-red-500 text-sm">
                    {String(errors.confirmPassword.message)}
                  </p>
                )}
              </div>
              <Button className="w-full" disabled={isSubmitting}>
                {isSubmitting ? "Please Wait" : "Submit"}
              </Button>
            </form>
          )}
        </CardContent>
      </Card>
    </AuthLayout>
  );
};

export default SetPassword;
