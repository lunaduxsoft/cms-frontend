import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useRef } from "react";
import { iconMap } from "@/utils/icon-map";

export function SubjectWithPlaceholders({
  id,
  value,
  onChange,
  disabled,
  placeholders,
}: {
  id: string;
  value: string;
  onChange: (val: string) => void;
  disabled?: boolean;
  placeholders: { key: string; label: string }[];
}) {
  const ChevronDown = iconMap["ChevronDown"];
  const inputRef = useRef<HTMLInputElement | null>(null);

  const handleInsert = (placeholder: string) => {
    // Insert at cursor position
    if (inputRef.current) {
      const start = inputRef.current.selectionStart ?? value.length;
      const end = inputRef.current.selectionEnd ?? value.length;

      const newValue = value.slice(0, start) + placeholder + value.slice(end);

      onChange(newValue);

      // Delay focus until dropdown closes
      setTimeout(() => {
        inputRef.current?.focus();
        inputRef.current?.setSelectionRange(
          start + placeholder.length,
          start + placeholder.length
        );
      }, 30);
    } else {
      // fallback append
      onChange(`${value} ${placeholder}`);
    }
  };

  return (
    <div className="space-y-1">
      <div className="flex justify-between items-center">
        <Label htmlFor={id} className={disabled ? "text-gray-400" : ""}>
          Subject
        </Label>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="text-sm flex gap-2 items-center"
              disabled={disabled}
            >
              <ChevronDown size={14} /> Placeholders
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-[250px]">
            <DropdownMenuLabel className="text-xs font-semibold">
              Insert Placeholder
            </DropdownMenuLabel>
            {placeholders.map((ph) => (
              <DropdownMenuItem
                key={ph.key}
                onSelect={(e) => {
                  e.preventDefault(); // prevent losing focus weirdly
                  handleInsert(ph.key);
                }}
              >
                {ph.label}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <Input
        id={id}
        ref={inputRef}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Enter Subject"
        disabled={disabled}
      />
    </div>
  );
}
