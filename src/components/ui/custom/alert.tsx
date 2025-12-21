import React, { ReactNode } from "react";
import { AlertCircle, Info, CheckCircle, TriangleAlert } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { cn } from "@/lib/utils";

type AlertMessageVariant =
  | "default"
  | "destructive"
  | "primary"
  | "success"
  | "warning";

interface AlertMessageProps {
  variant?: AlertMessageVariant;
  icon?: ReactNode;
  children: ReactNode;
  className?: string;
  descriptionClassName?: string;
}

const variantConfig: Record<
  AlertMessageVariant,
  {
    baseVariant: "default" | "destructive";
    icon: ReactNode;
    containerClass: string;
    descriptionClass: string;
  }
> = {
  default: {
    baseVariant: "default",
    icon: <Info className="h-4 w-4" />,
    containerClass: "",
    descriptionClass: "",
  },
  destructive: {
    baseVariant: "destructive",
    icon: <AlertCircle className="h-4 w-4" />,
    containerClass: "text-red-600 border-red-600/50 bg-red-300/10",
    descriptionClass: "",
  },
  primary: {
    baseVariant: "default",
    icon: <Info className="h-4 w-4 text-primary" />,
    containerClass: "border-[#CBE8FF] text-primary bg-[#F2F9FF]",
    descriptionClass: "text-[#005BA6]",
  },
  success: {
    baseVariant: "default",
    icon: <CheckCircle className="h-4 w-4 text-green-500" />,
    containerClass:
      "border-green-500/50 text-green-700 bg-green-500/10 dark:text-green-400 dark:border-green-500/30 dark:bg-green-500/10",
    descriptionClass: "text-green-700 dark:text-green-400",
  },
  warning: {
    baseVariant: "default",
    icon: <TriangleAlert className="h-4 w-4 text-yellow-500" />,
    containerClass:
      "border-yellow-500/50 text-yellow-700 bg-yellow-500/10 dark:text-yellow-400 dark:border-yellow-500/30 dark:bg-yellow-500/10",
    descriptionClass: "text-yellow-700 dark:text-yellow-400",
  },
};

const AlertMessage: React.FC<AlertMessageProps> = ({
  variant = "primary",
  className,
  children,
  icon,
  descriptionClassName,
}) => {
  const config = variantConfig[variant];
  const displayIcon = icon || config.icon;

  return (
    <Alert
      variant={config.baseVariant}
      className={cn(config.containerClass, className)}
    >
      {displayIcon}
      <AlertDescription
        className={cn(
          config.descriptionClass,
          descriptionClassName,
          "!text-[14px]"
        )}
      >
        {children}
      </AlertDescription>
    </Alert>
  );
};

export default AlertMessage;
