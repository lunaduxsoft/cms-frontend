import React, { useRef, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { X, Search } from "lucide-react";
import { cn } from "@/lib/utils";

interface SearchBarProps {
  value: string;
  onChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onClear: () => void;
  placeholder?: string;
  className?: string;
  autoFocus?: boolean;
  onFocus?: () => void;
  onClick?: () => void;
  onClose?: () => void;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  value,
  onChange,
  onClear,
  onClose,
  placeholder = "Search...",
  className,
  autoFocus = false,
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (autoFocus && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [autoFocus]);

  return (
    <div
      className={cn(
        "flex items-center bg-white border border-gray-300 rounded-md overflow-hidden shadow-xs h-9 px-2 transition-all",
        className
      )}
    >
      <Search size={16} className="text-gray-400 mr-2 shrink-0" />

      <Input
        ref={inputRef}
        aria-label="Search"
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        className="border-0 focus-visible:ring-0 focus-visible:ring-offset-0 h-full text-sm px-0 bg-transparent text-black"
        style={{ minWidth: "150px" }}
      />

      {value && (
        <Button
          variant="ghost"
          size="icon"
          onClick={onClear}
          className="h-7 w-7 text-gray-500 hover:text-gray-700 transition-opacity duration-200"
          title="Clear search"
        >
          <X size={16} />
        </Button>
      )}
      {onClose && !value && (
        <Button
          variant="ghost"
          size="icon"
          onClick={onClose}
          className="h-7 w-7 text-gray-500 hover:text-gray-700 transition-opacity duration-200"
          title="Clear search"
        >
          <X size={16} />
        </Button>
      )}
    </div>
  );
};
