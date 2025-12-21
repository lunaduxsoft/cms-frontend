import * as React from "react";
import { cn } from "@/lib/utils";

type Variant = "default" | "muted" | "primary" | "error" | "success";
type FontWeight = "default" | "medium" | "semibold" | "bold";

interface TypographyProps extends React.HTMLAttributes<HTMLElement> {
  variant?: Variant;
  fontWeight?: FontWeight;
}

const getTextColor = (variant: Variant = "default") => {
  switch (variant) {
    case "primary":
      return "text-primary";
    case "muted":
      return "text-muted";
    case "error":
      return "text-destructive";
    case "success":
      return "text-green-600 dark:text-green-500";
    case "default":
    default:
      return "text-black dark:text-white";
  }
};

const getFontWeightClass = (weight: FontWeight = "default") => {
  switch (weight) {
    case "medium":
      return "font-medium";
    case "semibold":
      return "font-semibold";
    case "bold":
      return "font-bold";
    case "default":
    default:
      return "";
  }
};

export function H1({
  className,
  variant = "default",
  fontWeight = "default",
  ...props
}: TypographyProps) {
  return (
    <h1
      className={cn(
        "scroll-m-20 text-4xl tracking-tight",
        getTextColor(variant),
        getFontWeightClass(fontWeight),
        className
      )}
      {...props}
    />
  );
}

export function H2({
  className,
  variant = "default",
  fontWeight = "default",
  ...props
}: TypographyProps) {
  return (
    <h2
      className={cn(
        "scroll-m-20 text-2xl tracking-tight",
        getTextColor(variant),
        getFontWeightClass(fontWeight),
        className
      )}
      {...props}
    />
  );
}

export function H3({
  className,
  variant = "default",
  fontWeight = "default",
  ...props
}: TypographyProps) {
  return (
    <h3
      className={cn(
        "scroll-m-20 text-xl tracking-tight",
        getTextColor(variant),
        getFontWeightClass(fontWeight),
        className
      )}
      {...props}
    />
  );
}

export function H4({
  className,
  variant = "default",
  fontWeight = "default",
  ...props
}: TypographyProps) {
  return (
    <h4
      className={cn(
        "scroll-m-20 text-lg tracking-tight",
        getTextColor(variant),
        getFontWeightClass(fontWeight),
        className
      )}
      {...props}
    />
  );
}

export function Paragraph({
  className,
  variant = "default",
  fontWeight = "default",
  ...props
}: TypographyProps) {
  return (
    <p
      className={cn(
        "leading-6",
        getTextColor(variant),
        getFontWeightClass(fontWeight),
        className
      )}
      {...props}
    />
  );
}

export function SmallText({
  className,
  variant = "default",
  fontWeight = "default",
  ...props
}: TypographyProps) {
  return (
    <span
      className={cn(
        "text-sm block",
        getTextColor(variant),
        getFontWeightClass(fontWeight),
        className
      )}
      {...props}
    />
  );
}
export function ExtraSmallText({
  className,
  variant = "default",
  fontWeight = "default",
  ...props
}: TypographyProps) {
  return (
    <span
      className={cn(
        "text-xs block",
        getTextColor(variant),
        getFontWeightClass(fontWeight),
        className
      )}
      {...props}
    />
  );
}

export function MutedText({
  className,
  fontWeight = "default",
  ...props
}: Omit<TypographyProps, "variant">) {
  return (
    <p
      className={cn(
        "text-xs text-muted-foreground",
        getFontWeightClass(fontWeight),
        className
      )}
      {...props}
    />
  );
}

export function ErrorText({
  className,
  fontWeight = "default",
  ...props
}: Omit<TypographyProps, "variant">) {
  return (
    <p
      className={cn(
        "text-xs mt-1 ml-1",
        getTextColor("error"),
        getFontWeightClass(fontWeight),
        className
      )}
      {...props}
    />
  );
}

export function SectionTitle({
  className,
  variant = "default",
  fontWeight = "default",
  ...props
}: TypographyProps) {
  return (
    <h3
      className={cn(
        "border-y w-full py-2 text-sm font-semibold",
        getTextColor(variant),
        getFontWeightClass(fontWeight),
        className
      )}
      {...props}
    />
  );
}
