import * as React from "react";
import { cn } from "@/lib/utils";
import { FieldMasterType } from "@/data/enums/shared.enums";

type InputSemanticType =
  | "text"
  | "number"
  | "email"
  | FieldMasterType.ALPHA_NUMERIC;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const sanitizeByType = (type: InputSemanticType, value: string): string => {
  if (type === "number") {
    return value.replace(/[^0-9.]/g, "");
  }
  if (type === "email") {
    return value.replace(/[^\w.@+-]/g, "");
  }
  if (type === "ALPHA_NUMERIC") {
    return value.replace(/[^a-zA-Z0-9]/g, "");
  }
  return value;
};

interface InputProps extends React.ComponentProps<"input"> {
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

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      className,
      type,
      onChange,
      onKeyDown,
      value: propValue,
      defaultValue,
      ...props
    },
    ref
  ) => {
    const dataSensitive = props["data-sensitive"];
    const isSensitive = type === "password" || dataSensitive === true;
    const isPassword = type === "password";

    const [internalValue, setInternalValue] = React.useState(
      propValue ?? defaultValue ?? ""
    );

    React.useEffect(() => {
      if (propValue !== undefined) {
        setInternalValue(propValue);
      }
    }, [propValue]);

    const prevent = (e: React.SyntheticEvent) => {
      e.preventDefault();
      e.stopPropagation();
    };

    const sensitiveHandlers = isSensitive
      ? Object.fromEntries(SENSITIVE_EVENTS.map((e) => [e, prevent]))
      : {};

    const semanticType: InputSemanticType =
      type === "number" ||
      type === "email" ||
      type === FieldMasterType.ALPHA_NUMERIC ||
      type === "text"
        ? (type as InputSemanticType)
        : "text";

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const rawValue = e.target.value ?? "";
      const globallySanitizedValue = rawValue.replace(/[<>$%*]/g, "");
      let finalValue = globallySanitizedValue;

      if (!isPassword) {
        finalValue = sanitizeByType(semanticType, globallySanitizedValue);
      }

      setInternalValue(finalValue);

      if (onChange) {
        const syntheticEvent = {
          ...e,
          target: { ...e.target, value: finalValue },
        };
        onChange(syntheticEvent as React.ChangeEvent<HTMLInputElement>);
      }

      if (semanticType === "email") {
        e.target.setCustomValidity(
          finalValue && !EMAIL_REGEX.test(finalValue)
            ? "Invalid email format"
            : ""
        );
      }
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (type === "number") {
        const allowedKeys = [
          "Backspace",
          "Delete",
          "ArrowLeft",
          "ArrowRight",
          "ArrowUp",
          "ArrowDown",
          "Tab",
          "Home",
          "End",
        ];
        if (allowedKeys.includes(e.key) || e.ctrlKey || e.metaKey) {
          onKeyDown?.(e);
          return;
        }

        if (e.key === "." && !e.currentTarget.value.includes(".")) {
          onKeyDown?.(e);
          return;
        }
        if (!/[0-9]/.test(e.key)) {
          e.preventDefault();
        }
      }
      onKeyDown?.(e);
    };

    return (
      <input
        type={type}
        ref={ref}
        data-slot="input"
        className={cn(
          "border-input file:text-foreground placeholder:text-muted-foreground selection:bg-primary selection:text-primary-foreground flex h-9 w-full min-w-0 rounded-md border bg-transparent px-3 py-1 text-base shadow-xs transition-[color,box-shadow] focus-visible:ring-1 focus-visible:ring-primary focus-visible:outline-none focus-visible:border-primary disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 text-sm",
          className
        )}
        {...props}
        {...sensitiveHandlers}
        value={internalValue}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
      />
    );
  }
);

Input.displayName = "Input";
