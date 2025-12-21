import React, { useState, useEffect, useCallback, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { CalendarIcon, Pencil } from "lucide-react";
import { IoArrowBackCircle } from "react-icons/io5";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  format,
  subDays,
  addDays,
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
  subMonths,
  addMonths,
} from "date-fns";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { DateFilter } from "../../types/filter.types";

interface DateFilterViewProps {
  onBack: () => void;
  onFilterChange: (filter: DateFilter | null) => void;
  currentFilter: DateFilter | undefined;
  filterTitle: string;
}

const DateFilterView: React.FC<DateFilterViewProps> = ({
  onBack,
  onFilterChange,
  currentFilter,
  filterTitle,
}) => {
  const [dateFilterType, setDateFilterType] = useState<string | null>(
    currentFilter?.type || null
  );
  const [selectedDate, setSelectedDate] = useState<string | undefined>(
    currentFilter?.startDate
  );
  const [startDate, setStartDate] = useState<string | undefined>(
    currentFilter?.startDate
  );
  const [endDate, setEndDate] = useState<string | undefined>(
    currentFilter?.endDate
  );

  // Popover states
  const [isBeforePopoverOpen, setIsBeforePopoverOpen] = useState(false);
  const [isAfterPopoverOpen, setIsAfterPopoverOpen] = useState(false);
  const [isStartDatePopoverOpen, setIsStartDatePopoverOpen] = useState(false);
  const [isEndDatePopoverOpen, setIsEndDatePopoverOpen] = useState(false);
  const [isOnPopoverOpen, setIsOnPopoverOpen] = useState(false);
  const [isNotOnPopoverOpen, setIsNotOnPopoverOpen] = useState(false);

  // Memoize predefined filters list to prevent recreating on every render
  const predefinedFilters = useMemo(
    () => [
      "Today",
      "Tomorrow",
      "Yesterday",
      "Tomorrow Onwards",
      "Till Yesterday",
      "Last Month",
      "This Month",
      "Next Month",
      "Last Week",
      "This Week",
      "Next Week",
    ],
    []
  );

  // Memoize date calculation functions
  const getPredefinedDate = useCallback((type: string): Date => {
    const today = new Date();
    switch (type) {
      case "Today":
        return today;
      case "Tomorrow":
        return addDays(today, 1);
      case "Yesterday":
        return subDays(today, 1);
      case "Tomorrow Onwards":
        return addDays(today, 1);
      case "Till Yesterday":
        return subDays(today, 1);
      case "Last Month":
        const lastMonth = subMonths(today, 1);
        return startOfMonth(lastMonth);
      case "This Month":
        return startOfMonth(today);
      case "Next Month":
        const nextMonth = addMonths(today, 1);
        return startOfMonth(nextMonth);
      case "Last Week":
        const lastWeek = subDays(today, 7);
        return startOfWeek(lastWeek, { weekStartsOn: 1 });
      case "This Week":
        return startOfWeek(today, { weekStartsOn: 1 });
      case "Next Week":
        const nextWeek = addDays(today, 7);
        return startOfWeek(nextWeek, { weekStartsOn: 1 });
      default:
        return today;
    }
  }, []);

  const getDateRange = useCallback(
    (type: string): { startDate: Date; endDate: Date } => {
      const today = new Date();
      switch (type) {
        case "Last Month":
          const lastMonth = subMonths(today, 1);
          return {
            startDate: startOfMonth(lastMonth),
            endDate: endOfMonth(lastMonth),
          };
        case "This Month":
          return {
            startDate: startOfMonth(today),
            endDate: endOfMonth(today),
          };
        case "Next Month":
          const nextMonth = addMonths(today, 1);
          return {
            startDate: startOfMonth(nextMonth),
            endDate: endOfMonth(nextMonth),
          };
        case "Last Week":
          const lastWeek = subDays(today, 7);
          return {
            startDate: startOfWeek(lastWeek, { weekStartsOn: 1 }),
            endDate: endOfWeek(lastWeek, { weekStartsOn: 1 }),
          };
        case "This Week":
          return {
            startDate: startOfWeek(today, { weekStartsOn: 1 }),
            endDate: endOfWeek(today, { weekStartsOn: 1 }),
          };
        case "Next Week":
          const nextWeek = addDays(today, 7);
          return {
            startDate: startOfWeek(nextWeek, { weekStartsOn: 1 }),
            endDate: endOfWeek(nextWeek, { weekStartsOn: 1 }),
          };
        default:
          return {
            startDate: today,
            endDate: today,
          };
      }
    },
    []
  );

  // Create filter based on current state - memoized to prevent recreating
  const createFilter = useCallback((): DateFilter | null => {
    if (!dateFilterType) return null;

    if (predefinedFilters.includes(dateFilterType)) {
      const predefinedDate = getPredefinedDate(dateFilterType);

      // Handle range-based predefined filters
      if (
        [
          "Last Month",
          "This Month",
          "Next Month",
          "Last Week",
          "This Week",
          "Next Week",
        ].includes(dateFilterType)
      ) {
        const range = getDateRange(dateFilterType);
        return {
          type: dateFilterType,
          operator: "BETWEEN",
          startDate: range.startDate.toISOString(),
          endDate: range.endDate.toISOString(),
        };
      }

      // Handle single date predefined filters
      let operator: DateFilter["operator"];
      switch (dateFilterType) {
        case "Today":
        case "Tomorrow":
        case "Yesterday":
          operator = "EQUALS";
          break;
        case "Tomorrow Onwards":
          operator = "GREATER_THAN_OR_EQUAL";
          break;
        case "Till Yesterday":
          operator = "LESS_THAN_OR_EQUAL";
          break;
        default:
          operator = "EQUALS";
      }

      return {
        type: dateFilterType,
        operator,
        startDate: predefinedDate.toISOString(),
      };
    }

    // Handle custom date filters
    switch (dateFilterType) {
      case "Before":
        return selectedDate
          ? { type: "Before", operator: "LESS_THAN", startDate: selectedDate }
          : null;
      case "After":
        return selectedDate
          ? { type: "After", operator: "GREATER_THAN", startDate: selectedDate }
          : null;
      case "Between":
        return startDate && endDate
          ? { type: "Between", operator: "BETWEEN", startDate, endDate }
          : null;
      case "Not Between":
        return startDate && endDate
          ? { type: "Not Between", operator: "NOT_BETWEEN", startDate, endDate }
          : null;
      case "On":
        return selectedDate
          ? { type: "On", operator: "EQUALS", startDate: selectedDate }
          : null;
      case "Not On":
        return selectedDate
          ? { type: "Not On", operator: "NOTEQUALS", startDate: selectedDate }
          : null;
      default:
        return null;
    }
  }, [
    dateFilterType,
    selectedDate,
    startDate,
    endDate,
    predefinedFilters,
    getPredefinedDate,
    getDateRange,
  ]);

  // Initialize state from currentFilter only once
  useEffect(() => {
    if (currentFilter) {
      setDateFilterType(currentFilter.type);
      setSelectedDate(currentFilter.startDate);
      setStartDate(currentFilter.startDate);
      setEndDate(currentFilter.endDate);
    }
  }, []); // Empty dependency array - only run on mount

  // Handle filter changes - simplified useEffect
  useEffect(() => {
    const filter = createFilter();
    onFilterChange(filter);
  }, [createFilter, onFilterChange]);

  // Handle radio change - clear date states when switching types
  const handleRadioChange = useCallback((value: string) => {
    setDateFilterType(value);

    // Clear date states when switching filter types
    if (
      !["Before", "After", "Between", "Not Between", "On", "Not On"].includes(
        value
      )
    ) {
      setSelectedDate(undefined);
      setStartDate(undefined);
      setEndDate(undefined);
    }

    // Close all popovers
    setIsBeforePopoverOpen(false);
    setIsAfterPopoverOpen(false);
    setIsStartDatePopoverOpen(false);
    setIsEndDatePopoverOpen(false);
    setIsOnPopoverOpen(false);
    setIsNotOnPopoverOpen(false);
  }, []);

  // Date selection handlers
  const handleBeforeDateSelect = useCallback((date: Date | undefined) => {
    setSelectedDate(date?.toISOString());
    setIsBeforePopoverOpen(false);
  }, []);

  const handleAfterDateSelect = useCallback((date: Date | undefined) => {
    setSelectedDate(date?.toISOString());
    setIsAfterPopoverOpen(false);
  }, []);

  const handleStartDateSelect = useCallback((date: Date | undefined) => {
    setStartDate(date?.toISOString());
    setIsStartDatePopoverOpen(false);
  }, []);

  const handleEndDateSelect = useCallback((date: Date | undefined) => {
    setEndDate(date?.toISOString());
    setIsEndDatePopoverOpen(false);
  }, []);

  const handleOnDateSelect = useCallback((date: Date | undefined) => {
    setSelectedDate(date?.toISOString());
    setIsOnPopoverOpen(false);
  }, []);

  const handleNotOnDateSelect = useCallback((date: Date | undefined) => {
    setSelectedDate(date?.toISOString());
    setIsNotOnPopoverOpen(false);
  }, []);

  return (
    <div>
      <div className="flex items-center gap-3 mb-6 border-b pb-4">
        <div
          onClick={onBack}
          className="cursor-pointer flex items-center gap-2"
        >
          <IoArrowBackCircle className="h-5 w-5 text-gray-600" />
          <span className="text-sm text-gray-600 font-normal">Back</span>
        </div>
      </div>

      <div className="flex items-center gap-3 mb-6 border-b pb-4">
        <h3 className="text-blue-500 font-medium">{filterTitle}</h3>
        <Pencil
          onClick={onBack}
          className="h-4 w-4 ml-auto text-blue-500 ml-2"
        />
      </div>

      <RadioGroup
        onValueChange={handleRadioChange}
        value={dateFilterType || ""}
        className="space-y-2"
      >
        {/* Date Selection Filters */}
        <div className="space-y-2">
          <Label className="flex items-center space-x-2">
            <RadioGroupItem value="Before" id="before" />
            <span className="text-gray-600 font-normal">Before</span>
          </Label>
          {dateFilterType === "Before" && (
            <div className="mt-3 ml-4">
              <Popover
                open={isBeforePopoverOpen}
                onOpenChange={setIsBeforePopoverOpen}
              >
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal h-10"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {selectedDate ? (
                      format(new Date(selectedDate), "PPP")
                    ) : (
                      <span>Pick a date</span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={selectedDate ? new Date(selectedDate) : undefined}
                    onSelect={handleBeforeDateSelect}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>
          )}
        </div>

        <div className="space-y-2">
          <Label className="flex items-center space-x-2">
            <RadioGroupItem value="After" id="after" />
            <span className="text-gray-600 font-normal">After</span>
          </Label>
          {dateFilterType === "After" && (
            <div className="mt-3 ml-4">
              <Popover
                open={isAfterPopoverOpen}
                onOpenChange={setIsAfterPopoverOpen}
              >
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal h-10"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {selectedDate ? (
                      format(new Date(selectedDate), "PPP")
                    ) : (
                      <span>Pick a date</span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={selectedDate ? new Date(selectedDate) : undefined}
                    onSelect={handleAfterDateSelect}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>
          )}
        </div>

        <div className="space-y-2">
          <Label className="flex items-center space-x-2">
            <RadioGroupItem value="Between" id="between" />
            <span className="text-gray-600 font-normal">Between</span>
          </Label>
          {dateFilterType === "Between" && (
            <div className="mt-3 ml-4 flex gap-2 w-full">
              <div className="w-full">
                <Popover
                  open={isStartDatePopoverOpen}
                  onOpenChange={setIsStartDatePopoverOpen}
                >
                  <PopoverTrigger asChild>
                    <Button
                      variant={"outline"}
                      className={cn(
                        "w-full justify-start text-left font-normal h-10"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {startDate ? (
                        format(new Date(startDate), "PPP")
                      ) : (
                        <span>{"Pick a date"}</span>
                      )}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={startDate ? new Date(startDate) : undefined}
                      onSelect={handleStartDateSelect}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>
              <div className="w-full">
                <Popover
                  open={isEndDatePopoverOpen}
                  onOpenChange={setIsEndDatePopoverOpen}
                >
                  <PopoverTrigger asChild>
                    <Button
                      variant={"outline"}
                      className={cn(
                        "w-full justify-start text-left font-normal h-10"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {endDate ? (
                        format(new Date(endDate), "PPP")
                      ) : (
                        <span>{"Pick a date"}</span>
                      )}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={endDate ? new Date(endDate) : undefined}
                      onSelect={handleEndDateSelect}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>
            </div>
          )}
        </div>

        <div className="space-y-2">
          <Label className="flex items-center space-x-2">
            <RadioGroupItem value="Not Between" id="not-between" />
            <span className="text-gray-600 font-normal">Not Between</span>
          </Label>
          {dateFilterType === "Not Between" && (
            <div className="mt-3 ml-4 flex gap-2 w-full">
              <div className="w-full">
                <Popover
                  open={isStartDatePopoverOpen}
                  onOpenChange={setIsStartDatePopoverOpen}
                >
                  <PopoverTrigger asChild>
                    <Button
                      variant={"outline"}
                      className={cn(
                        "w-full justify-start text-left font-normal h-10"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {startDate ? (
                        format(new Date(startDate), "PPP")
                      ) : (
                        <span>{"Pick a date"}</span>
                      )}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={startDate ? new Date(startDate) : undefined}
                      onSelect={handleStartDateSelect}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>
              <div className="w-full">
                <Popover
                  open={isEndDatePopoverOpen}
                  onOpenChange={setIsEndDatePopoverOpen}
                >
                  <PopoverTrigger asChild>
                    <Button
                      variant={"outline"}
                      className={cn(
                        "w-full justify-start text-left font-normal h-10"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {endDate ? (
                        format(new Date(endDate), "PPP")
                      ) : (
                        <span>{"Pick a date"}</span>
                      )}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={endDate ? new Date(endDate) : undefined}
                      onSelect={handleEndDateSelect}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>
            </div>
          )}
        </div>

        <div className="space-y-2">
          <Label className="flex items-center space-x-2">
            <RadioGroupItem value="On" id="on" />
            <span className="text-gray-600 font-normal">On</span>
          </Label>
          {dateFilterType === "On" && (
            <div className="mt-3 ml-4">
              <Popover open={isOnPopoverOpen} onOpenChange={setIsOnPopoverOpen}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal h-10"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {selectedDate ? (
                      format(new Date(selectedDate), "PPP")
                    ) : (
                      <span>Pick a date</span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={selectedDate ? new Date(selectedDate) : undefined}
                    onSelect={handleOnDateSelect}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>
          )}
        </div>

        <div className="space-y-2">
          <Label className="flex items-center space-x-2">
            <RadioGroupItem value="Not On" id="not-on" />
            <span className="text-gray-600 font-normal">Not On</span>
          </Label>
          {dateFilterType === "Not On" && (
            <div className="mt-3 ml-4">
              <Popover
                open={isNotOnPopoverOpen}
                onOpenChange={setIsNotOnPopoverOpen}
              >
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal h-10"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {selectedDate ? (
                      format(new Date(selectedDate), "PPP")
                    ) : (
                      <span>Pick a date</span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={selectedDate ? new Date(selectedDate) : undefined}
                    onSelect={handleNotOnDateSelect}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>
          )}
        </div>

        {/* Predefined Date Filters */}
        <div className="space-y-2">
          <Label className="flex items-center space-x-2">
            <RadioGroupItem value="Today" id="today" />
            <span className="text-gray-600 font-normal">Today</span>
          </Label>
        </div>

        <div className="space-y-2">
          <Label className="flex items-center space-x-2">
            <RadioGroupItem value="Tomorrow" id="tomorrow" />
            <span className="text-gray-600 font-normal">Tomorrow</span>
          </Label>
        </div>

        <div className="space-y-2">
          <Label className="flex items-center space-x-2">
            <RadioGroupItem value="Tomorrow Onwards" id="tomorrow-onwards" />
            <span className="text-gray-600 font-normal">Tomorrow Onwards</span>
          </Label>
        </div>

        <div className="space-y-2">
          <Label className="flex items-center space-x-2">
            <RadioGroupItem value="Yesterday" id="yesterday" />
            <span className="text-gray-600 font-normal">Yesterday</span>
          </Label>
        </div>

        <div className="space-y-2">
          <Label className="flex items-center space-x-2">
            <RadioGroupItem value="Till Yesterday" id="till-yesterday" />
            <span className="text-gray-600 font-normal">Till Yesterday</span>
          </Label>
        </div>

        <div className="space-y-2">
          <Label className="flex items-center space-x-2">
            <RadioGroupItem value="Last Month" id="last-month" />
            <span className="text-gray-600 font-normal">Last Month</span>
          </Label>
        </div>

        <div className="space-y-2">
          <Label className="flex items-center space-x-2">
            <RadioGroupItem value="This Month" id="this-month" />
            <span className="text-gray-600 font-normal">This Month</span>
          </Label>
        </div>

        <div className="space-y-2">
          <Label className="flex items-center space-x-2">
            <RadioGroupItem value="Next Month" id="next-month" />
            <span className="text-gray-600 font-normal">Next Month</span>
          </Label>
        </div>

        <div className="space-y-2">
          <Label className="flex items-center space-x-2">
            <RadioGroupItem value="Last Week" id="last-week" />
            <span className="text-gray-600 font-normal">Last Week</span>
          </Label>
        </div>

        <div className="space-y-2">
          <Label className="flex items-center space-x-2">
            <RadioGroupItem value="This Week" id="this-week" />
            <span className="text-gray-600 font-normal">This Week</span>
          </Label>
        </div>

        <div className="space-y-2">
          <Label className="flex items-center space-x-2">
            <RadioGroupItem value="Next Week" id="next-week" />
            <span className="text-gray-600 font-normal">Next Week</span>
          </Label>
        </div>
      </RadioGroup>
    </div>
  );
};

export default DateFilterView;
