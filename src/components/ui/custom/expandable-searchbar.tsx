import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Search } from "lucide-react";
import { SearchBar } from "@/components/ui/custom/search-bar";
import { cn } from "@/lib/utils";
import { useLocation } from "react-router-dom";

interface ExpandableSearchBarProps {
  value: string;
  onSearchChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  onClick?: () => void;
  onFocus?: () => void;
}

export const ExpandableSearchBar: React.FC<ExpandableSearchBarProps> = ({
  value,
  onSearchChange,
  placeholder,
  className,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const location = useLocation();

  useEffect(() => {
    onSearchChange("");
    setIsExpanded(false);
  }, [location.pathname, location.search]);

  const handleClear = () => {
    if (value) {
      onSearchChange("");
    } else {
      setIsExpanded(false);
    }
  };
  const handleClose = () => {
    setIsExpanded(false);
  };

  if (!isExpanded) {
    return (
      <Button
        variant="outline"
        className={cn("rounded-full w-9 h-9 p-0", className)}
        onClick={() => setIsExpanded(true)}
        aria-label="Open search"
      >
        <Search size={16} />
      </Button>
    );
  }

  return (
    <SearchBar
      value={value}
      onChange={(e) => onSearchChange(e.target.value)}
      onClear={handleClear}
      onClose={handleClose}
      placeholder={placeholder}
      className={className}
      autoFocus
    />
  );
};
