import * as React from "react";
import { cn } from "@/lib/utils";
import { sanitizeInput } from "@/utils/shared.utils";

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.ComponentProps<"textarea">
>(({ className, onChange, value: propValue, defaultValue, ...props }, ref) => {
  const [internalValue, setInternalValue] = React.useState(
    propValue ?? defaultValue ?? ""
  );

  React.useEffect(() => {
    if (propValue !== undefined) {
      setInternalValue(propValue);
    }
  }, [propValue]);

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const rawValue = e.target.value ?? "";
    const finalValue = sanitizeInput(rawValue, "textarea");

    setInternalValue(finalValue);

    if (onChange) {
      const syntheticEvent = {
        ...e,
        target: { ...e.target, value: finalValue },
      };
      onChange(syntheticEvent as React.ChangeEvent<HTMLTextAreaElement>);
    }
  };

  return (
    <textarea
      ref={ref}
      data-slot="textarea"
      className={cn(
        "border-input placeholder:text-muted-foreground focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive flex field-sizing-content min-h-16 w-full rounded-md border bg-transparent px-3 py-2 text-base shadow-xs transition-[color,box-shadow] outline-none focus-visible:ring-[1px] focus-visible:ring-primary focus-visible:border-primary disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
        className
      )}
      {...props}
      value={internalValue}
      onChange={handleChange}
    />
  );
});

Textarea.displayName = "Textarea";
