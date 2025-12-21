import { toastApi } from "@/components/toast/ToastProvider";
import { RuleType } from "@/data/enums/workflows.enums";
import { ColumnDef } from "@tanstack/react-table";
import { useEffect, useRef } from "react";

export function generateColumns<T extends object>(data: T[]): ColumnDef<T>[] {
  if (data.length === 0) return [];

  return Object.keys(data[0]).map((key) => ({
    accessorKey: key,
    header: key.charAt(0).toUpperCase() + key.slice(1),
  }));
}

export const getColSpanClass = (cols?: number | "full") => {
  switch (cols) {
    case 1:
      return "lg:col-span-1";
    case 2:
      return "lg:col-span-2";
    case 3:
      return "lg:col-span-3";
    case 4:
      return "lg:col-span-4";
    case "full":
      return "lg:col-span-full";
    default:
      return "lg:col-span-2";
  }
};

export const handleFetchError = (err: any) => {
  const errorMessage = err?.message || "Failed to Fetch Data";
  toastApi.error(errorMessage);
};
export const handleError = (err: unknown) => {
  let errorMessage = "Something went wrong";
  if (typeof err === "string") {
    errorMessage = err;
  } else if (err instanceof Error) {
    errorMessage = err.message;
  } else if (typeof err === "object" && err !== null) {
    const maybeError = err as any;

    errorMessage =
      maybeError.response?.data?.message ||
      maybeError.data?.message ||
      maybeError.message ||
      maybeError.error ||
      errorMessage;
  }
  toastApi.error(errorMessage);
};

export function formatDate(value: string | Date) {
  const date = new Date(value);

  if (isNaN(date.getTime())) {
    return String(value);
  }

  const day = String(date.getUTCDate()).padStart(2, "0");
  const month = date.toLocaleString("en-IN", {
    month: "short",
    timeZone: "UTC",
  });
  const year = date.getUTCFullYear();

  const formattedMonth =
    month.charAt(0).toUpperCase() + month.slice(1, 3).toLowerCase();

  return `${day}-${formattedMonth}-${year}`;
}

export function formatDateTimeToLocal(dateString: string): string {
  const date = new Date(dateString);

  if (isNaN(date.getTime())) {
    return dateString;
  }

  const formatter = new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });

  const parts = formatter.formatToParts(date);

  const day = parts.find((p) => p.type === "day")?.value?.padStart(2, "0");
  const month = parts.find((p) => p.type === "month")?.value || "";
  const year = parts.find((p) => p.type === "year")?.value;
  const hour = parts.find((p) => p.type === "hour")?.value;
  const minute = parts.find((p) => p.type === "minute")?.value;
  const dayPeriod = parts
    .find((p) => p.type === "dayPeriod")
    ?.value?.toUpperCase();

  const formattedMonth =
    month.charAt(0).toUpperCase() + month.slice(1, 3).toLowerCase();

  return `${day}-${formattedMonth}-${year}, ${hour}:${minute} ${dayPeriod}`;
}

export const getErrorMessage = (error: unknown): string => {
  if (error instanceof Error) {
    return error.message;
  }
  if (error && typeof error === "object" && "message" in error) {
    return String((error as { message: unknown }).message);
  }
  if (typeof error === "string") {
    return error;
  }
  return "An unexpected error occurred. Please try again.";
};

export const getRuleType = (columnName?: string): RuleType => {
  if (!columnName) return RuleType.FORMFIELD;
  if (columnName.startsWith("level_")) {
    return RuleType.ENTITY_MAPPING;
  }
  if (columnName === "product_type_id" || columnName === "fraud_nature_id") {
    return RuleType.STATIC;
  }
  if (columnName.startsWith("entity_")) {
    return RuleType.ENTITY_MAPPING;
  }
  return RuleType.FORMFIELD;
};

export const copyToClipboard = async (
  text: string,
  successMsg = "",
  errorMsg = ""
) => {
  try {
    await navigator.clipboard.writeText(text);
    toastApi.success(successMsg || "Copied!");
  } catch (err) {
    toastApi.error(errorMsg || "Failed to copy.");
    console.error(err);
  }
};

export const sanitizeInput = (value: string, type?: string) => {
  let sanitized = value;

  switch (type) {
    case "text":
    case "textarea": {
      sanitized = sanitized.replace(/<[^>]*>?/gm, "");
      sanitized = sanitized.replace(/[>$%*]/g, "");
      sanitized = sanitized.replace(/([&!()\/-]){2,}/g, "$1");
      break;
    }
    case "number":
      sanitized = sanitized.replace(/\D/g, "");
      break;
    case "email":
      sanitized = sanitized.trim();
      break;
    default:
      break;
  }

  return sanitized;
};

export function getSafePattern(patternString: string): RegExp | null {
  const safePatterns: { [key: string]: RegExp } = {
    "^[0-9]{10}$": /^[0-9]{10}$/,
    "^[a-zA-Z0-9]+$": /^[a-zA-Z0-9]+$/,
    "^[\\w._%+-]+@[\\w.-]+\\.[a-zA-Z]{2,}$":
      /^[\w._%+-]+@[\w.-]+\.[a-zA-Z]{2,}$/,
    "^+?[1-9]d{1,14}$": /^\+?[1-9]\d{1,14}$/,
    "^#(?:[0-9a-fA-F]{3}){1,2}$": /^#(?:[0-9a-fA-F]{3}){1,2}$/,
    "^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-4[0-9a-fA-F]{3}-[89ab][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$":
      /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-4[0-9a-fA-F]{3}-[89ab][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$/,
    "^(https?://)?([\\w.-]+)\\.([a-z]{2,})([\\/w .-]*)*/?$":
      /^(https?:\/\/)?([\w.-]+)\.([a-z]{2,})([\/\w .-]*)*\/?$/,
    "^[0-9]{5,6}$": /^[0-9]{5,6}$/,
  };

  if (patternString in safePatterns) {
    return safePatterns[patternString];
  }
  return null;
}

export const removeEmptyKeys = (
  obj: Record<string, any>
): Record<string, any> => {
  return Object.entries(obj).reduce((acc, [key, value]) => {
    if (value === null || value === "") return acc;

    if (Array.isArray(value)) {
      if (value.length > 0) acc[key] = value;
    } else if (typeof value === "object") {
      const cleaned = removeEmptyKeys(value);
      if (Object.keys(cleaned).length > 0) acc[key] = cleaned;
    } else {
      acc[key] = value;
    }

    return acc;
  }, {} as Record<string, any>);
};

export function changeEmptyToNull<T>(data: T): T {
  if (typeof data === "object" && data !== null) {
    if (Array.isArray(data)) {
      return data.map((item) => changeEmptyToNull(item)) as T;
    } else {
      const result: any = {};
      for (const [key, value] of Object.entries(data)) {
        result[key] = value === "" ? null : changeEmptyToNull(value);
      }
      return result;
    }
  }
  return data;
}

export const usePersistentScroll = (key: string) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const saved = localStorage.getItem(key);
    if (ref.current && saved) {
      ref.current.scrollTop = parseInt(saved, 10);
    }
  }, [key]);

  useEffect(() => {
    const handleSave = () => {
      if (ref.current) {
        localStorage.setItem(key, ref.current.scrollTop.toString());
      }
    };

    const node = ref.current;
    if (node) node.addEventListener("scroll", handleSave);

    return () => {
      if (node) node.removeEventListener("scroll", handleSave);
      handleSave();
    };
  }, [key]);

  return ref;
};

export function getExcelFileNameFromDisposition(
  contentDisposition: string | null
): string {
  if (!contentDisposition) return "downloaded-file.xlsx";

  const utf8Match = contentDisposition.match(
    /filename\*\s*=\s*UTF-8''([^;]+)/i
  );
  if (utf8Match?.[1]) {
    return decodeURIComponent(utf8Match[1]);
  }

  const quotedMatch = contentDisposition.match(/filename="([^"]+)"/i);
  if (quotedMatch?.[1]) {
    return quotedMatch[1];
  }

  const unquotedMatch = contentDisposition.match(/filename=([^;]+)/i);
  if (unquotedMatch?.[1]) {
    return unquotedMatch[1];
  }

  return "downloaded-file.xlsx";
}

export function getDocumentDisplayFileName(
  filename?: string,
  maxLength: number = 50
) {
  if (!filename || typeof filename !== "string") return "";

  if (filename.length <= maxLength) return filename;

  const extIndex = filename.lastIndexOf(".");
  if (extIndex === -1) {
    return filename.slice(0, maxLength) + "...";
  }

  const extension = filename.slice(extIndex);
  const baseName = filename.slice(0, extIndex);

  const truncateLength = maxLength - extension.length - 3;
  return baseName.slice(0, truncateLength) + "..." + extension;
}

export const normalizeDefault = (val: any) =>
  val === "" || val === undefined || val === null ? null : val;

export const getHierarchyLevelsFromData = (rows: any[]): string[] => {
  const seen = new Set<string>();
  const levels: string[] = [];

  rows.forEach((row) => {
    row.entity_hierarchy_mapping?.forEach((mapping: any) => {
      const name = mapping.level_hierarchy?.name;
      if (name && !seen.has(name)) {
        seen.add(name);
        levels.push(name);
      }
    });
  });

  return levels;
};
