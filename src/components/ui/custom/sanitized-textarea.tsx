import * as React from "react";
import { cn } from "@/lib/utils";
import { sanitizeByType } from "@/lib/sanitize";

interface TextareaInputProps extends React.ComponentProps<"textarea"> {
  "data-sensitive"?: boolean;
}

const SENSITIVE_EVENTS = [
  "onCopy",
  "onCut",
  "onPaste",
  "onContextMenu",
  "onDragStart",
  "onDrop",
] as const;

export const TextareaInput = React.forwardRef<
  HTMLTextAreaElement,
  TextareaInputProps
>(({ className, onChange, onPaste, onDrop, ...props }, ref) => {
  const dataSensitive = props["data-sensitive"];
  const isSensitive =
    dataSensitive === true ||
    (typeof dataSensitive === "string" && dataSensitive === "true");

  const prevent = (e: React.SyntheticEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const sensitiveHandlers = isSensitive
    ? Object.fromEntries(SENSITIVE_EVENTS.map((e) => [e, prevent]))
    : {};

  const handleInsert = (
    e:
      | React.ClipboardEvent<HTMLTextAreaElement>
      | React.DragEvent<HTMLTextAreaElement>,
    getData: () => string
  ) => {
    if (isSensitive) return prevent(e as any);

    const text = getData();
    const sanitized = sanitizeByType("textarea", text);
    if (sanitized !== text) {
      e.preventDefault();
      const target = e.target as HTMLTextAreaElement;
      const { selectionStart, selectionEnd, value } = target;
      const start = selectionStart ?? value.length;
      const end = selectionEnd ?? start;
      target.value = value.slice(0, start) + sanitized + value.slice(end);
      const pos = start + sanitized.length;
      requestAnimationFrame(() => target.setSelectionRange(pos, pos));
      target.dispatchEvent(new Event("input", { bubbles: true }));
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const sanitized = sanitizeByType("textarea", e.target.value ?? "");
    if (sanitized !== e.target.value) e.target.value = sanitized;
    onChange?.(e);
  };

  return (
    <textarea
      ref={ref}
      className={cn(
        "border-input placeholder:text-sm placeholder:text-muted-foreground flex w-full min-w-0 rounded-md border bg-transparent px-3 py-2 text-sm shadow-xs focus-visible:ring-1 focus-visible:ring-primary focus-visible:outline-none focus-visible:border-primary disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...props}
      {...sensitiveHandlers}
      onChange={handleChange}
      onPaste={(e) => handleInsert(e, () => e.clipboardData.getData("text"))}
      onDrop={(e) => handleInsert(e, () => e.dataTransfer.getData("text"))}
    />
  );
});

TextareaInput.displayName = "TextareaInput";
