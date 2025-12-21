import { InfoIcon } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { truncateString } from "@/utils/string.utils";
import { formatDate } from "@/utils/shared.utils";

/**
 * Detect if a value is an attachment-array: array && some element is object with filename/name/file_name
 */
const looksLikeAttachmentArray = (val: any): boolean => {
  if (!Array.isArray(val) || val.length === 0) return false;
  return val.some(
    (v) =>
      v &&
      typeof v === "object" &&
      (Object.prototype.hasOwnProperty.call(v, "filename") ||
        Object.prototype.hasOwnProperty.call(v, "file_name") ||
        Object.prototype.hasOwnProperty.call(v, "name"))
  );
};

type BuildOptions = {
  excludeHeaders?: string[]; // headers to ignore (internal)
  truncateLength?: number; // how many chars to show before tooltip
  maxCellWidth?: string; // tailwind max width class for truncation (e.g. "max-w-[160px]")
};

export const buildNoticeColumns = (
  headers: string[] = [],
  rows: any[] = [],
  opts: BuildOptions = {}
) => {
  const {
    excludeHeaders = [],
    truncateLength = 20,
    maxCellWidth = "max-w-[200px]",
  } = opts;

  // helper: get a sample non-empty value from rows for a header
  const sampleForHeader = (header: string) => {
    for (const r of rows) {
      const v = r?.[header];
      if (v !== undefined && v !== null && v !== "") return v;
    }
    return undefined;
  };

  return headers
    .filter((h) => !excludeHeaders.includes(h))
    .map((header) => {
      const fullHeaderText = header;
      const headerToDisplay = truncateString(fullHeaderText, truncateLength);
      const isDateColumn = /date/i.test(header);

      const sample = sampleForHeader(header);
      const sampleIsAttachmentArray = looksLikeAttachmentArray(sample);

      return {
        accessorKey: header,
        header: () => (
          <div className="flex items-center gap-1">
            <span>{headerToDisplay}</span>
            {headerToDisplay !== fullHeaderText && (
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <InfoIcon className="h-4 w-4 text-gray-400 cursor-help" />
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>{fullHeaderText}</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            )}
          </div>
        ),
        cell: ({ getValue }: any) => {
          const value = getValue();

          // empty checks
          if (
            value === null ||
            value === undefined ||
            value === "" ||
            (Array.isArray(value) && value.length === 0)
          ) {
            return "-";
          }

          // attachments-like array -> extract filenames robustly
          if (
            Array.isArray(value) &&
            (sampleIsAttachmentArray ||
              value.some((v) => v && typeof v === "object"))
          ) {
            // try to map out filenames or name/file_name keys; fallback to JSON stringify of element
            const filenames = value.map((el: any) => {
              if (!el && typeof el !== "string") return JSON.stringify(el);
              if (typeof el === "string") return el; // maybe array of strings
              if (el.filename) return el.filename;
              if (el.file_name) return el.file_name;
              if (el.name) return el.name;
              // fallback: stringify
              try {
                return JSON.stringify(el);
              } catch {
                return String(el);
              }
            });

            return (
              <div className="flex flex-col">
                {filenames.map((fn: string, i: number) => (
                  <span
                    key={i}
                    title={fn}
                    className={`truncate ${maxCellWidth}`}
                  >
                    {truncateString(fn, truncateLength)}
                  </span>
                ))}
              </div>
            );
          }

          if (isDateColumn) {
            try {
              return formatDate(value);
            } catch {}
          }

          const headerLooksLikeDate =
            /date|dob|created|updated|issued|on$/i.test(header.trim());

          const isIsoDateTime =
            typeof value === "string" &&
            /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/.test(value);

          const isSimpleDate =
            typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value);

          const isSimpleDateTime =
            typeof value === "string" &&
            /^\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}(:\d{2})?$/.test(value);

          const isUnixTimestamp =
            (typeof value === "number" && value.toString().length >= 10) ||
            (typeof value === "string" && /^\d{10,13}$/.test(value));

          try {
            if (headerLooksLikeDate) {
              return formatDate(value);
            }
            if (isIsoDateTime) {
              return formatDate(value);
            }
            if (isSimpleDate) {
              return formatDate(value);
            }
            if (isSimpleDateTime) {
              return formatDate(value.replace(" ", "T"));
            }
            if (isUnixTimestamp) {
              const ts = Number(value);
              return formatDate(new Date(ts).toISOString());
            }
          } catch (e) {}

          // arrays of strings (non-attachment arrays)
          if (Array.isArray(value)) {
            const joined = value.join(", ");
            return (
              <span title={joined} className={`truncate ${maxCellWidth}`}>
                {truncateString(joined, truncateLength)}
              </span>
            );
          }

          // booleans
          if (typeof value === "boolean") {
            return value ? "Yes" : "No";
          }

          // objects (non-array) -> try to show useful property or JSON
          if (typeof value === "object") {
            // if it has 'value' or 'label' or 'name' typical for selects
            if (value.value || value.label || value.name) {
              const candidate = value.label ?? value.name ?? value.value;
              return (
                <span
                  title={String(candidate)}
                  className={`truncate ${maxCellWidth}`}
                >
                  {truncateString(String(candidate), truncateLength)}
                </span>
              );
            }
            // fallback to stringify short
            try {
              const s = JSON.stringify(value);
              return (
                <span title={s} className={`truncate ${maxCellWidth}`}>
                  {truncateString(s, truncateLength)}
                </span>
              );
            } catch {
              return String(value);
            }
          }

          // primitives (string/number)
          const asText = String(value);
          return (
            <span title={asText} className={`truncate ${maxCellWidth}`}>
              {truncateString(asText, truncateLength)}
            </span>
          );
        },
      };
    });
};
