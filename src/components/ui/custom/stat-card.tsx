import React, { useState } from "react";
import { cn } from "@/lib/utils";
import { GraphType } from "@/data/enums/analytics.enums";
import { Eye, MoreVertical } from "lucide-react";
import { FiArrowUp, FiArrowDown } from "react-icons/fi";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

// Enhanced type definitions for better type safety
export type ChangeType = "increase" | "decrease";

export interface StatCardData {
  title: string;
  value?: string;
  change?: number;
  changeType?: ChangeType;
  lastMonth?: string;
  graphType: GraphType;
}

export interface StatCardProps {
  // Core data
  title: string;
  value?: string;
  change?: number;
  changeType?: ChangeType;
  lastMonth?: string;
  
  // Graph type for styling variants
  graphType?: GraphType;
  
  // Interaction
  onClick?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  onView?: () => void;
  
  // Customization
  className?: string;
  children?: React.ReactNode;
  
  // Display controls
  showChange?: boolean;
  showLastMonth?: boolean;
  showGraphTypeLabel?: boolean;
  showActions?: boolean;
  
  // Size variants
  size?: "sm" | "md" | "lg";
  
  // Loading state
  isLoading?: boolean;
}

// Graph type specific styling configurations (simplified)
const GRAPH_TYPE_CONFIGS = {
  [GraphType.STANDARD]: {
    containerClass: "bg-white border-gray-200",
    titleClass: "text-black font-medium",
    valueClass: "text-foreground font-semibold",
    changeClass: {
      increase: "text-[#3AA757]",
      decrease: "text-[#D83025]"
    }
  },
  [GraphType.GROWTH_INDEX]: {
    containerClass: "bg-white border-gray-200",
    titleClass: "text-black font-medium",
    valueClass: "text-foreground font-semibold",
    changeClass: {
      increase: "text-[#3AA757]",
      decrease: "text-[#D83025]"
    }
  },
  [GraphType.BASIC]: {
    containerClass: "bg-white border-gray-200",
    titleClass: "text-black font-medium",
    valueClass: "text-foreground font-semibold",
    changeClass: {
      increase: "text-[#3AA757]",
      decrease: "text-[#D83025]"
    }
  },
  [GraphType.SCORECARD]: {
    containerClass: "bg-white border-gray-200",
    titleClass: "text-black font-medium",
    valueClass: "text-foreground font-semibold",
    changeClass: {
      increase: "text-[#3AA757]",
      decrease: "text-[#D83025]"
    }
  },
  [GraphType.RANKINGS]: {
    containerClass: "bg-white border-gray-200",
    titleClass: "text-black font-medium",
    valueClass: "text-foreground font-semibold",
    changeClass: {
      increase: "text-[#3AA757]",
      decrease: "text-[#D83025]"
    }
  }
} as const;

// Size configurations
const SIZE_CONFIGS = {
  sm: {
    container: "p-4 min-h-24",
    title: "text-xs",
    value: "text-lg",
    change: "text-xs px-2 py-1",
    lastMonth: "text-xs"
  },
  md: {
    container: "p-6 min-h-32",
    title: "text-sm",
    value: "text-2xl",
    change: "text-xs px-2 py-1",
    lastMonth: "text-sm"
  },
  lg: {
    container: "p-8",
    title: "text-md",
    value: "text-3xl",
    change: "text-sm px-3 py-2",
    lastMonth: "text-base"
  }
} as const;

// Loading skeleton component
const StatCardSkeleton: React.FC<{ size?: "sm" | "md" | "lg" }> = ({ size = "md" }) => {
  const sizeConfig = SIZE_CONFIGS[size];
  
  return (
    <div className={cn(
      "bg-white rounded-xl border border-gray-200 animate-pulse",
      sizeConfig.container
    )}>
      <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
      <div className="h-8 bg-gray-200 rounded w-1/2 mb-2"></div>
      <div className="h-3 bg-gray-200 rounded w-1/3"></div>
    </div>
  );
};

// Main StatCard component
const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  change,
  changeType,
  lastMonth,
  graphType = GraphType.BASIC,
  onClick,
  onEdit,
  onDelete,
  onView,
  className,
  children,
  showChange = true,
  showLastMonth = true,
  showGraphTypeLabel = false,
  showActions = false,
  size = "md",
  isLoading = false
}) => {
  // Early return for loading state
  if (isLoading) {
    return <StatCardSkeleton size={size} />;
  }

  const isClickable = !!onClick;
  const config = GRAPH_TYPE_CONFIGS[graphType];
  const sizeConfig = SIZE_CONFIGS[size];
  const [isHovered, setIsHovered] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  // Get graph type display name
  const getGraphTypeLabel = (type: GraphType): string => {
    const labels = {
      [GraphType.STANDARD]: "Standard",
      [GraphType.GROWTH_INDEX]: "Growth Index",
      [GraphType.BASIC]: "Basic",
      [GraphType.SCORECARD]: "Scorecard",
      [GraphType.RANKINGS]: "Rankings"
    };
    return labels[type];
  };

  return (
    <div
      className={cn(
        // Base styles
        "rounded-xl border flex flex-col transition-all duration-200 relative group",
        // Graph type specific styling
        config.containerClass,
        // Size specific styling
        sizeConfig.container,
        // Interactive styles
        isClickable && "cursor-pointer hover:shadow-lg hover:border-gray-300 transition-all duration-200",
        // Custom className
        className
      )}
      onClick={onClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      role={isClickable ? "button" : undefined}
      tabIndex={isClickable ? 0 : undefined}
      onKeyDown={isClickable ? (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onClick?.();
        }
      } : undefined}
    >
      {/* Header with title and graph type label */}
      <div className="flex items-start justify-between mb-2">
        <div className="flex items-start gap-2 flex-1 min-w-0">
          <p className={cn(
            "font-medium break-words leading-tight",
            config.titleClass,
            sizeConfig.title
          )}>
            {title}
          </p>
          {showActions && (
            <div className="w-4 h-4 flex items-start justify-center pt-0.5">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onView?.();
                }}
                className="p-0 border-0 bg-transparent cursor-pointer"
              >
                <Eye className={cn(
                  "w-4 h-4 text-gray-400 hover:text-gray-600 transition-colors",
                  isHovered ? "opacity-100" : "opacity-0"
                )} />
              </button>
            </div>
          )}
        </div>
        <div className="flex items-start gap-2 flex-shrink-0">
          {showGraphTypeLabel && (
            <span className="text-xs px-2 py-1 rounded-full bg-gray-100 text-gray-600">
              {getGraphTypeLabel(graphType)}
            </span>
          )}
          {showActions && (
            <div className="w-8 h-8 flex items-center justify-center">
              <DropdownMenu 
                onOpenChange={setIsDropdownOpen}
              >
                <DropdownMenuTrigger asChild>
                  <Button 
                    variant="ghost" 
                    className={cn(
                      "ml-10 h-8 w-8 p-0 transition-opacity",
                      (isHovered || isDropdownOpen) ? "opacity-100" : "opacity-0"
                    )}
                    onClick={(e) => {
                      e.stopPropagation();
                    }}
                  >
                    <span className="sr-only">Open Actions</span>
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  {onEdit && (
                    <DropdownMenuItem 
                      onClick={(e) => {
                        e.stopPropagation();
                        onEdit();
                      }}
                    >
                      Edit
                    </DropdownMenuItem>
                  )}
                  {onDelete && (
                    <DropdownMenuItem 
                      onClick={(e) => {
                        e.stopPropagation();
                        onDelete();
                      }}
                      className="text-red-600 focus:text-red-600"
                    >
                      Delete
                    </DropdownMenuItem>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          )}
        </div>
      </div>

      {/* Content area */}
      {children ? (
        <div className="flex-1 flex items-center justify-center">
          {children}
        </div>
      ) : (
        <div className="flex-1 flex flex-col justify-between">
          {/* Value and change */}
          <div className="flex items-center gap-2 mb-2">
            {value && (
              <p className={cn(
                "font-semibold",
                config.valueClass,
                sizeConfig.value
              )}>
                {value}
              </p>
            )}
            {showChange && change !== undefined && changeType && (
              <div className={cn(
                "flex items-center font-semibold",
                config.changeClass[changeType],
                sizeConfig.change
              )}>
                {changeType === "increase" ? (
                  <FiArrowUp className="mr-1" />
                ) : (
                  <FiArrowDown className="mr-1" />
                )}
                {change}%
              </div>
            )}
          </div>

          {/* Last month data */}
          {showLastMonth && lastMonth && (
            <p className={cn(
              "text-muted-foreground",
              sizeConfig.lastMonth
            )}>
              Last Month: {lastMonth}
            </p>
          )}
        </div>
      )}


    </div>
  );
};

// Export component as default
export default StatCard;