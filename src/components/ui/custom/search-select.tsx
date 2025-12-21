import React, { useState } from "react";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "../command";
import { Popover, PopoverContent, PopoverTrigger } from "../popover";
import { Button } from "../button";
import { Check, ChevronsUpDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { Checkbox } from "@/components/ui/checkbox";

export interface Option {
  id: string;
  name: string;
  label?: React.ReactNode;
  disabled?: boolean;
}

interface SelectProps {
  value: string | string[];
  onValueChange: (value: string | string[]) => void;
  placeholder: string;
  options: Option[];
  multi?: boolean;
  search?: boolean;
  disabled?: boolean;
  className?: string;
  filterFunction?: (option: Option, searchTerm: string) => boolean;
  allowSelectAll?: boolean;
}

const SearchSelect: React.FC<SelectProps> = ({
  value,
  onValueChange,
  placeholder,
  options,
  multi = false,
  search = false,
  disabled = false,
  className,
  filterFunction,
  allowSelectAll = false,
}) => {
  const [open, setOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const handleSelect = (optionId: string) => {
    if (multi) {
      const currentValues = Array.isArray(value) ? value : [];
      const isSelected = currentValues.includes(optionId);

      if (isSelected) {
        onValueChange(currentValues.filter((id) => id !== optionId));
      } else {
        onValueChange([...currentValues, optionId]);
      }
    } else {
      if (value === optionId) {
        onValueChange("");
      } else {
        onValueChange(optionId);
      }
      setOpen(false);
    }
  };

  const displayValue = () => {
    if (multi) {
      const selectedValues = Array.isArray(value) ? value : [];
      const selectedOptions = options.filter((o) =>
        selectedValues.includes(o.id)
      );

      if (!selectedOptions.length) return placeholder;
      if (selectedOptions.length === options.length) return "All selected";

      return selectedOptions.map(({ name }) => name).join(", ");
    }

    const selectedOption = options.find(({ id }) => id === value);
    return selectedOption?.name ?? placeholder;
  };

  const filteredOptions = options.filter((option: Option) => {
    if (filterFunction) {
      return filterFunction(option, searchTerm);
    }
    return (option?.name ?? "")
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
  });

  const currentSelectedValues = Array.isArray(value) ? value : [];
  const allVisibleSelected =
    filteredOptions.length > 0 &&
    filteredOptions.every((option) =>
      currentSelectedValues.includes(option.id)
    );

  const handleToggleAll = () => {
    const visibleIds = filteredOptions.map((opt) => opt.id);
    if (allVisibleSelected) {
      onValueChange(
        currentSelectedValues.filter((id) => !visibleIds.includes(id))
      );
    } else {
      onValueChange([...new Set([...currentSelectedValues, ...visibleIds])]);
    }
  };

  return (
    <Popover open={open && !disabled} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className={cn(
            "w-full font-light justify-between min-h-[38px]",
            className
          )}
          disabled={disabled}
        >
          <span className="truncate">{displayValue()}</span>
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0 pb-2">
        <Command shouldFilter={false}>
          {search && (
            <CommandInput
              placeholder="Search..."
              value={searchTerm}
              onValueChange={setSearchTerm}
            />
          )}
          <CommandEmpty>No Options found.</CommandEmpty>
          <CommandGroup>
            <CommandList className="max-h-[calc(256px)] overflow-y-auto">
              {multi && allowSelectAll && filteredOptions.length > 0 && (
                <CommandItem
                  key="select-all"
                  onSelect={handleToggleAll}
                  className="cursor-pointer"
                >
                  <Checkbox
                    checked={allVisibleSelected}
                    onCheckedChange={handleToggleAll}
                    className="mr-2 data-[state=checked]:bg-primary data-[state=checked]:border-primary [&_svg]:text-white [&_svg]:stroke-white"
                  />
                  {allVisibleSelected ? "Deselect All" : "Select All"}
                </CommandItem>
              )}

              {filteredOptions.map((option) => {
                const isSelected = multi
                  ? currentSelectedValues.includes(option.id)
                  : value === option.id;
                const isOptionDisabled = disabled || option.disabled;

                return (
                  <CommandItem
                    key={option.id}
                    value={option.id}
                    onSelect={() => handleSelect(option.id)}
                    disabled={isOptionDisabled}
                  >
                    {multi ? (
                      <Checkbox
                        checked={isSelected}
                        className={cn(
                          "mr-2",
                          "data-[state=checked]:bg-primary data-[state=checked]:border-primary",
                          "[&_svg]:text-white [&_svg]:stroke-white"
                        )}
                        onCheckedChange={() => handleSelect(option.id)}
                      />
                    ) : (
                      <Check
                        className={cn(
                          "mr-2 h-4 w-4",
                          isSelected ? "opacity-100" : "opacity-0"
                        )}
                      />
                    )}
                    {option.label ? option.label : option.name}
                  </CommandItem>
                );
              })}
            </CommandList>
          </CommandGroup>
        </Command>
      </PopoverContent>
    </Popover>
  );
};

export default SearchSelect;
