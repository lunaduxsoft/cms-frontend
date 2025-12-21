import React from "react";
import AuthLayout from "@/layout/AuthLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { NavLink } from "react-router-dom";
import { PasswordInput } from "@/components/ui/custom/password-input";
import { H3, SmallText } from "@/components/ui/custom/typography";
import { useLogin } from "@/features/auth/hooks/useLogin";
import FieldLabel from "@/components/ui/custom/field-label";

const Login: React.FC = () => {
  const {
    register,
    handleSubmit,
    onSubmit,
    errors,
    isSubmitting,
    captchaRequired,
    captchaSvg,
    isCaptchaLoading,
    fetchCaptcha,
    emailValue,
  } = useLogin();

  return (
    <AuthLayout>
      <Card
        className={`w-full max-w-md flex flex-col ${
          captchaRequired ? "min-h-[520px]" : "min-h-[380px]"
        }`}
      >
        <CardHeader>
          <CardTitle>
            <H3>Login</H3>
          </CardTitle>
          <SmallText variant="muted">
            Enter your email below to login to your account
          </SmallText>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)}>
            <div className="mb-5">
              <FieldLabel showStar>Email</FieldLabel>
              <Input
                type="email"
                placeholder="Enter your email address"
                {...register("email_id", { required: "Email is Required" })}
              />
              {errors.email_id?.message && (
                <p className="text-red-500 text-sm mt-1">
                  {String(errors.email_id.message)}
                </p>
              )}
            </div>

            <div className="mb-5">
              <div className="flex items-center justify-between">
                <FieldLabel showStar>Password</FieldLabel>
                <NavLink
                  to="/authentication/forgot-password"
                  className="text-primary"
                >
                  <SmallText className="mb-[5px]" variant="primary">
                    Forgot your password?
                  </SmallText>
                </NavLink>
              </div>
              <PasswordInput
                placeholder="Enter your password"
                {...register("password", { required: "Password is required" })}
              />
              {errors.password?.message && (
                <p className="text-red-500 text-sm mt-1">
                  {String(errors.password.message)}
                </p>
              )}
            </div>

            {captchaRequired && (
              <div className="mb-5">
                <Label className="mb-2 block">Captcha</Label>
                <div className="mb-3 flex items-center gap-3">
                  <div
                    className="border rounded p-2 bg-muted/30"
                    style={{
                      width: 150,
                      height: 50,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                    dangerouslySetInnerHTML={{ __html: captchaSvg || "" }}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => emailValue && fetchCaptcha(emailValue)}
                    disabled={isCaptchaLoading}
                    className="h-8 w-8 p-0"
                  >
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className={isCaptchaLoading ? "animate-spin" : ""}
                    >
                      <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" />
                      <path d="M21 3v5h-5" />
                      <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" />
                      <path d="M3 21v-5h5" />
                    </svg>
                  </Button>
                </div>
                <Input
                  type="text"
                  placeholder="Enter the text shown above"
                  {...register("captchaInput", {
                    required: captchaRequired ? "Captcha is required" : false,
                  })}
                />
                {errors.captchaInput?.message && (
                  <p className="text-red-500 text-sm mt-1">
                    {String(errors.captchaInput.message)}
                  </p>
                )}
              </div>
            )}

            <Button className="w-full" disabled={isSubmitting}>
              {isSubmitting ? "Logging in..." : "Login"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </AuthLayout>
  );
};

export default Login;
