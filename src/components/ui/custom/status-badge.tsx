import React from "react";
import clsx from "clsx";

interface StatusBadgeProps {
  status?: string;
  isActive?: boolean;
  className?: string;
  theme?: "red" | "green" | "yellow" | "muted" | "purple";
  displayText?: string;
}

const defaultTheme = {
  text: "text-gray-700",
  border: "border-gray-300",
  bg: "bg-gray-100",
};

const themeVariants: Record<string, typeof defaultTheme> = {
  red: {
    text: "text-red-700",
    border: "border-red-300",
    bg: "bg-red-50",
  },
  green: {
    text: "text-green-700",
    border: "border-green-300",
    bg: "bg-green-50",
  },
  yellow: {
    text: "text-yellow-600",
    border: "border-yellow-500",
    bg: "bg-yellow-50",
  },
  muted: defaultTheme,
  purple: {
    text: "text-purple-700",
    border: "border-purple-300",
    bg: "bg-purple-50",
  },
};

const statusThemes: Record<string, typeof defaultTheme> = {
  open: {
    text: "text-yellow-600",
    border: "border-yellow-500",
    bg: "bg-yellow-50",
  },
  pending: {
    text: "text-yellow-600",
    border: "border-yellow-500",
    bg: "bg-yellow-500/10",
  },
  rejected: {
    text: "text-red-700",
    border: "border-red-300",
    bg: "bg-red-50",
  },
  active: {
    text: "text-[#3D9D1F]",
    border: "border-[#B9EA93]",
    bg: "bg-green-50",
  },
  inactive: {
    text: "text-[#CF2232]",
    border: "border-[#FDA4A0]",
    bg: "bg-red-50",
  },
};

const successStatuses = ["close", "closed", "sent", "approved"];
successStatuses.forEach((s) => {
  statusThemes[s] = {
    text: "text-green-700",
    border: "border-green-300",
    bg: "bg-green-50",
  };
});

statusThemes["in_progress"] = statusThemes["open"];
statusThemes["new"] = statusThemes["active"];

statusThemes["sent_back"] = {
  text: "text-red-700",
  border: "border-red-300",
  bg: "bg-red-50",
};

statusThemes["recalled"] = {
  text: "text-gray-700",
  border: "border-gray-300",
  bg: "bg-gray-100",
};

statusThemes["unsubmitted"] = {
  text: "text-yellow-600",
  border: "border-yellow-500",
  bg: "bg-yellow-50",
};

statusThemes["awaiting_approval"] = statusThemes["unsubmitted"];

const StatusBadge: React.FC<StatusBadgeProps> = ({
  status,
  isActive,
  className,
  theme,
  displayText: customDisplayText,
}) => {
  // Normalize key WITHOUT breaking old behavior
  const normalizedKey =
    isActive !== undefined
      ? isActive
        ? "active"
        : "inactive"
      : status?.toLowerCase() ?? "";

  // Prioritize theme override, then RM/legacy themes, then fallback
  const appliedTheme = theme
    ? themeVariants[theme]
    : statusThemes[normalizedKey] || defaultTheme;

  const displayText =
    customDisplayText ??
    status?.replace(/_/g, " ")?.toLowerCase() ??
    (isActive !== undefined ? (isActive ? "Active" : "Inactive") : "");

  return (
    <div
      className={clsx(
        "border w-fit rounded px-2 py-[2px] flex items-center justify-center capitalize",
        appliedTheme.text,
        appliedTheme.border,
        appliedTheme.bg,
        className
      )}
    >
      <span className="text-[12px]">{displayText}</span>
    </div>
  );
};

export default StatusBadge;
