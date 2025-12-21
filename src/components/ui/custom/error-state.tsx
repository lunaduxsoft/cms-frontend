import React from "react";
import {
  AlertTriangle,
  RefreshCw,
  Home,
  HelpCircle,
  LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface ErrorStateProps {
  title?: string;
  description?: string;
  errorDetails?: string;
  onRetry?: () => void;
  showHomeButton?: boolean;
  showHelpButton?: boolean;
  supportEmail?: string;
  homeUrl?: string;
  helpUrl?: string;
  children?: React.ReactNode;
  icon?: LucideIcon;
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  title = "Something went wrong",
  description = "An unexpected error occurred.",
  errorDetails,
  onRetry,
  showHomeButton = false,
  showHelpButton = false,
  supportEmail = "support@yourapp.com",
  homeUrl = "/dashboard",
  helpUrl = "/help",
  children,
  icon: Icon = AlertTriangle,
}) => {
  const handleHomeClick = () => {
    window.location.href = homeUrl;
  };

  const handleHelpClick = () => {
    window.open(helpUrl, "_blank");
  };

  const handleSupportClick = () => {
    window.open(`mailto:${supportEmail}`, "_blank");
  };

  return (
    <div
      className="container mx-auto py-12 px-4 flex items-center justify-center"
      style={{ minHeight: "60vh" }}
    >
      <Card className="w-full max-w-md border">
        <CardHeader className="text-center pb-4">
          <div className="mx-auto w-16 h-16 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center mb-4">
            <Icon className="h-8 w-8 text-red-600 dark:text-red-400" />
          </div>
          <CardTitle className="text-xl font-semibold text-red-900 dark:text-red-100">
            {title}
          </CardTitle>
          <CardDescription className="text-red-700 dark:text-red-300 mt-2">
            {description}
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          {errorDetails && (
            <Alert className="border-red-200 bg-red-50 dark:bg-red-950/30 dark:border-red-800">
              <AlertDescription className="text-sm text-red-800 dark:text-red-200">
                <strong>Error details:</strong> {errorDetails}
              </AlertDescription>
            </Alert>
          )}

          {children && <div className="py-2">{children}</div>}

          <div className="flex flex-col gap-3 pt-2">
            {onRetry && (
              <Button
                onClick={onRetry}
                className="w-full bg-red-500 hover:bg-red-700 dark:bg-red-700 dark:hover:bg-red-800 text-white"
              >
                <RefreshCw className="mr-2 h-4 w-4" />
                Try Again
              </Button>
            )}

            {(showHomeButton || showHelpButton) && (
              <div className="flex gap-2">
                {showHomeButton && (
                  <Button
                    variant="outline"
                    onClick={handleHomeClick}
                    className="flex-1 border-red-200 text-red-700 dark:border-red-800 dark:text-red-300"
                  >
                    <Home className="mr-2 h-4 w-4" />
                    Home
                  </Button>
                )}
                {showHelpButton && (
                  <Button
                    variant="outline"
                    onClick={handleHelpClick}
                    className="flex-1 border-red-200 text-red-700 dark:border-red-800 dark:text-red-300"
                  >
                    <HelpCircle className="mr-2 h-4 w-4" />
                    Help
                  </Button>
                )}
              </div>
            )}
          </div>

          {supportEmail && (
            <div className="text-center pt-2">
              <p className="text-xs text-gray-600 dark:text-gray-400">
                If this problem persists, please contact{" "}
                <button
                  onClick={handleSupportClick}
                  className="text-red-600 dark:text-red-400 hover:underline font-medium"
                >
                  support
                </button>
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
