import React from "react";
import AuthLayout from "@/layout/AuthLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { MoveLeft, Loader2, CheckCircle } from "lucide-react";
import { H3, SmallText } from "@/components/ui/custom/typography";
import { useForgotPassword } from "@/features/auth/hooks/useForgotPassword";

const ForgotPassword: React.FC = () => {
  const {
    formData,
    handleChange,
    handleSubmit,
    loading,
    error,
    isSuccess,
    successMessage,
    goToLogin,
    goBack,
  } = useForgotPassword();

  return (
    <AuthLayout>
      <Card className="min-h-[350px] w-full max-w-md flex flex-col">
        <CardHeader className="gap-0">
          {!isSuccess && (
            <div
              className="text-primary flex items-center gap-2 mb-5 cursor-pointer hover:underline text-sm"
              onClick={!loading ? goBack : undefined}
              style={{ pointerEvents: loading ? "none" : "auto" }}
            >
              <MoveLeft size={16} /> Back to Login
            </div>
          )}

          <CardTitle>
            <H3 className={`${isSuccess ? "text-center" : ""}`}>
              {isSuccess ? "Check Your Email" : "Forgot Password?"}
            </H3>
          </CardTitle>
          <SmallText
            variant="muted"
            className={`${isSuccess ? "text-center" : ""}`}
          >
            {isSuccess
              ? "We've sent instructions to reset your password."
              : "Enter your email to receive reset instructions."}
          </SmallText>
        </CardHeader>

        <CardContent className="flex-grow flex flex-col">
          {!isSuccess ? (
            <form onSubmit={handleSubmit}>
              {error && (
                <div className="mb-4 text-center text-sm text-red-600 bg-red-100 border border-red-300 p-2 rounded">
                  {error}
                </div>
              )}

              <div className="mb-5">
                <Label htmlFor="email" className="font-normal">
                  Email
                </Label>
                <Input
                  id="email"
                  type="email"
                  name="email"
                  placeholder="Enter your email address"
                  className="mt-1"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  disabled={loading}
                />
              </div>

              <Button type="submit" className="w-full" disabled={loading}>
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {loading ? "Sending..." : "Send Reset Link"}
              </Button>
            </form>
          ) : (
            <div className="text-center flex flex-col items-center gap-4">
              <CheckCircle className="w-16 h-16 text-green-500" />
              <p className="text-muted">{successMessage}</p>
              <Button onClick={goToLogin} className="w-full mt-4">
                <MoveLeft size={16} className="mr-2" /> Back to Login
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </AuthLayout>
  );
};

export default ForgotPassword;
