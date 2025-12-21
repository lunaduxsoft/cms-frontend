"use client";
import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@/components/ui/popover";
import {
  Command,
  CommandInput,
  CommandGroup,
  CommandItem,
  CommandList,
  CommandEmpty,
} from "@/components/ui/command";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Check, ChevronDown, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

export type Option = {
  label: string;
  value: string;
  disabled?: boolean;
};

export interface MultiSelectProps {
  options: Option[];
  selectedValues?: string[];
  onChange?: (values: string[]) => void;
  onBlur?: () => void;
  placeholder?: string;
  disabled?: boolean;
  maxDisplayValues?: number;
  className?: string;
  name?: string;
  required?: boolean;
  emptyMessage?: string;
  searchPlaceholder?: string;
  clearable?: boolean;
}

const MultiSelectNew: React.FC<MultiSelectProps> = ({
  options,
  selectedValues,
  onChange,
  onBlur,
  placeholder = "Select options",
  disabled = false,
  maxDisplayValues = 3,
  className,
  name,
  required = false,
  emptyMessage = "No options found.",
  searchPlaceholder = "Search...",
  clearable = false,
}) => {
  const [selected, setSelected] = useState<string[]>(selectedValues || []);
  const [open, setOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    if (selectedValues !== undefined) {
      setSelected(selectedValues);
    }
  }, [selectedValues]);

  const toggleSelect = (value: string) => {
    const newSelected = selected.includes(value)
      ? selected.filter((item) => item !== value)
      : [...selected, value];

    setSelected(newSelected);
    onChange?.(newSelected);
  };

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "Escape") {
      setOpen(false);
    }
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSelected([]);
    onChange?.([]);
  };

  const handleRemoveItem = (e: React.MouseEvent, value: string) => {
    e.stopPropagation();
    const newSelected = selected.filter((item) => item !== value);
    setSelected(newSelected);
    onChange?.(newSelected);
  };

  const getDisplayValues = () => {
    if (selected.length === 0) return placeholder;

    const selectedLabels = selected.map(
      (val) => options.find((o) => o.value === val)?.label || val
    );

    if (selectedLabels.length <= maxDisplayValues) {
      return (
        <div className="flex items-center gap-1 overflow-hidden">
          {selected.map((value) => {
            const label =
              options.find((o) => o.value === value)?.label || value;
            return (
              <Badge
                key={value}
                variant="secondary"
                className="flex items-center gap-1 px-2 py-0 max-w-[150px]"
              >
                <span className="truncate">{label}</span>
                {clearable && (
                  <X
                    className="h-3 w-3 cursor-pointer flex-shrink-0"
                    onClick={(e) => handleRemoveItem(e, value)}
                  />
                )}
              </Badge>
            );
          })}
        </div>
      );
    }

    return (
      <div className="flex items-center gap-1 overflow-hidden">
        {selected.slice(0, maxDisplayValues).map((value) => {
          const label = options.find((o) => o.value === value)?.label || value;
          return (
            <Badge
              key={value}
              variant="secondary"
              className="flex items-center gap-1 px-2 py-0 max-w-[150px]"
            >
              <span className="truncate">{label}</span>
              {clearable && (
                <X
                  className="h-3 w-3 cursor-pointer flex-shrink-0"
                  onClick={(e) => handleRemoveItem(e, value)}
                />
              )}
            </Badge>
          );
        })}
        <Badge variant="secondary" className="px-2 py-0 flex-shrink-0">
          +{selected.length - maxDisplayValues} more
        </Badge>
      </div>
    );
  };

  const filteredOptions = options.filter((option) =>
    option.label.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className={cn("relative", className)}>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            className={cn(
              "w-full justify-between font-normal",
              !selected.length && "text-muted-foreground",
              "flex h-10 items-center text-sm"
            )}
            disabled={disabled}
            onClick={() => {
              setOpen(!open);
              setSearchQuery("");
            }}
            type="button"
          >
            <div className="flex-1 overflow-hidden text-left">
              {getDisplayValues()}
            </div>

            <div className="flex items-center gap-1 flex-shrink-0">
              {clearable && selected.length > 0 && (
                <X
                  className="h-4 w-4 cursor-pointer opacity-50 hover:opacity-100"
                  onClick={handleClear}
                />
              )}
              <ChevronDown className="h-4 w-4 opacity-50" />
            </div>
          </Button>
        </PopoverTrigger>
        <PopoverContent
          className="w-[var(--radix-popover-trigger-width)] p-0"
          align="start"
          onKeyDown={handleKeyDown}
          onBlur={onBlur}
        >
          <Command>
            <CommandInput
              placeholder={searchPlaceholder}
              value={searchQuery}
              onValueChange={setSearchQuery}
            />
            <CommandList>
              <ScrollArea className="h-60">
                <CommandEmpty>{emptyMessage}</CommandEmpty>
                <CommandGroup>
                  {filteredOptions.map((option) => (
                    <CommandItem
                      key={option.value}
                      onSelect={() => {
                        if (!option.disabled) toggleSelect(option.value);
                      }}
                      className={cn(
                        "flex items-center",
                        option.disabled && "cursor-not-allowed opacity-60"
                      )}
                      disabled={option.disabled}
                    >
                      <div className="mr-2 flex h-4 w-4 items-center justify-center flex-shrink-0">
                        <Check
                          className={
                            selected.includes(option.value)
                              ? "opacity-100"
                              : "opacity-0"
                          }
                          size={16}
                        />
                      </div>
                      <span className="truncate">{option.label}</span>
                    </CommandItem>
                  ))}
                </CommandGroup>
              </ScrollArea>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>

      {name && (
        <input
          type="hidden"
          name={name}
          value={selected.join(",")}
          required={required}
        />
      )}
    </div>
  );
};

export default MultiSelectNew;
