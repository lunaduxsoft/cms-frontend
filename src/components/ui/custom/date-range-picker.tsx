import React, { useEffect, useState } from "react";
import { format } from "date-fns";
import { DateRange } from "react-day-picker";
import { Calendar as CalendarIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

interface DateRangePickerProps {
  className?: string;
  date: DateRange | undefined;
  onApply: (date: DateRange | undefined) => void;
  buttonClassName?: string;
}

export const DateRangePicker: React.FC<DateRangePickerProps> = ({
  className,
  date: controlledDate,
  onApply,
  buttonClassName,
}) => {
  const [date, setDate] = useState<DateRange | undefined>(controlledDate);
  const [popoverOpen, setPopoverOpen] = useState(false);

  useEffect(() => {
    setDate(controlledDate);
  }, [controlledDate]);

  const handleApply = () => {
    onApply(date);
    setPopoverOpen(false);
  };

  const handleClear = () => {
    setDate(undefined);
    onApply(undefined);
    setPopoverOpen(false);
  };

  return (
    <div className={cn("grid gap-2", className)}>
      <Popover open={popoverOpen} onOpenChange={setPopoverOpen}>
        <PopoverTrigger asChild>
          <Button
            id="date"
            variant={"outline"}
            size="sm"
            className={cn(
              buttonClassName || "w-[250px] py-4.5 justify-center text-left font-normal",
              !date && "text-muted"
            )}
          >
            <CalendarIcon className="mr-2 h-4 w-4" />
            {date?.from ? (
              date.to ? (
                <>
                  {format(date.from, "LLL dd, y")} -{" "}
                  {format(date.to, "LLL dd, y")}
                </>
              ) : (
                format(date.from, "LLL dd, y")
              )
            ) : (
              <span>Pick a date range</span>
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="end">
          <Calendar
            mode="range"
            selected={date}
            onSelect={setDate}
            numberOfMonths={2}
          />
          <div className="flex justify-end gap-2 p-3 border-t">
            <Button variant="ghost" size="sm" onClick={handleClear}>
              Clear
            </Button>
            <Button size="sm" onClick={handleApply}>
              Apply
            </Button>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
};
