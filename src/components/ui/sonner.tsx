import { useTheme } from "next-themes";
import React from "react";
import { Toaster as Sonner, ToasterProps } from "sonner";

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme = "system" } = useTheme();

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      className="toaster group"
      style={
        {
          "--normal-bg": "var(--popover)",
          "--normal-text": "var(--popover-foreground)",
          "--normal-border": "var(--border)",
        } as React.CSSProperties
      }
      toastOptions={{
        ...props.toastOptions,
        classNames: {
          ...props.toastOptions?.classNames,
          success: "bg-green-50 text-green-800 border-green-300",
          error: "bg-red-50 text-red-800 border-red-300",
          warning: "bg-amber-50 text-amber-800 border-amber-300",
          info: "bg-blue-50 text-blue-800 border-blue-300",
        },
      }}
      {...props}
    />
  );
};

export { Toaster };
