// src/features/case-management/filters/filter-view/DateFilterView.tsx
import { useCallback, useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import DateInput from "@/components/ui/custom/date-input"; // expects: value, onChange, placeholder
import { DateFilter } from "../types/advance-filter.types";
import {
  addDays,
  subDays,
  startOfMonth,
  endOfMonth,
  subMonths,
  addMonths,
  startOfWeek,
  endOfWeek,
  addWeeks,
  subWeeks,
  format,
} from "date-fns";
import SearchSelect from "@/components/ui/custom/search-select"; // expects Option[] with { id, name }

interface Props {
  onBack: () => void;
  onFilterChange: (filter: DateFilter | null) => void;
  currentFilter?: DateFilter;
  filterTitle: string;
}

const PREDEFINED = [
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
] as const;

const TYPE_OPTIONS = [
  "Before",
  "After",
  "Between",
  "Not Between",
  "On",
  "Not On",
  ...PREDEFINED,
] as const;

export default function DateFilterView({
  onBack,
  onFilterChange,
  currentFilter,
  filterTitle,
}: Props) {
  // normalized state
  const [type, setType] = useState<DateFilter["type"]>(
    currentFilter?.type ?? "On"
  );
  const [startDate, setStartDate] = useState<Date | undefined>(
    currentFilter?.startDate ? new Date(currentFilter.startDate) : undefined
  );
  const [endDate, setEndDate] = useState<Date | undefined>(
    currentFilter?.endDate ? new Date(currentFilter.endDate) : undefined
  );

  // Helpers: compute date / range for a predefined type
  const computePredefined = useCallback((t: string) => {
    const today = new Date();
    switch (t) {
      case "Today":
        return { start: today, end: today, op: "EQUALS" as const };
      case "Tomorrow":
        return {
          start: addDays(today, 1),
          end: addDays(today, 1),
          op: "EQUALS" as const,
        };
      case "Yesterday":
        return {
          start: subDays(today, 1),
          end: subDays(today, 1),
          op: "EQUALS" as const,
        };
      case "Tomorrow Onwards":
        return {
          start: addDays(today, 1),
          end: undefined,
          op: "GREATER_THAN_OR_EQUAL" as const,
        };
      case "Till Yesterday":
        return {
          start: undefined,
          end: subDays(today, 1),
          op: "LESS_THAN_OR_EQUAL" as const,
        };
      case "Last Month": {
        const last = subMonths(today, 1);
        return {
          start: startOfMonth(last),
          end: endOfMonth(last),
          op: "BETWEEN" as const,
        };
      }
      case "This Month":
        return {
          start: startOfMonth(today),
          end: endOfMonth(today),
          op: "BETWEEN" as const,
        };
      case "Next Month": {
        const next = addMonths(today, 1);
        return {
          start: startOfMonth(next),
          end: endOfMonth(next),
          op: "BETWEEN" as const,
        };
      }
      case "Last Week": {
        const last = subWeeks(today, 1);
        return {
          start: startOfWeek(last, { weekStartsOn: 1 }),
          end: endOfWeek(last, { weekStartsOn: 1 }),
          op: "BETWEEN" as const,
        };
      }
      case "This Week":
        return {
          start: startOfWeek(today, { weekStartsOn: 1 }),
          end: endOfWeek(today, { weekStartsOn: 1 }),
          op: "BETWEEN" as const,
        };
      case "Next Week": {
        const next = addWeeks(today, 1);
        return {
          start: startOfWeek(next, { weekStartsOn: 1 }),
          end: endOfWeek(next, { weekStartsOn: 1 }),
          op: "BETWEEN" as const,
        };
      }
      default:
        return { start: today, end: today, op: "EQUALS" as const };
    }
  }, []);

  // Build the DateFilter or null
  const builtFilter = useMemo((): DateFilter | null => {
    // predefined
    if ((PREDEFINED as readonly string[]).includes(type)) {
      const p = computePredefined(type);
      if (p.op === "BETWEEN") {
        return {
          type,
          operator: p.op,
          startDate: p.start?.toISOString(),
          endDate: p.end?.toISOString(),
        };
      }
      if (p.op === "GREATER_THAN_OR_EQUAL") {
        return { type, operator: p.op, startDate: p.start?.toISOString() };
      }
      if (p.op === "LESS_THAN_OR_EQUAL") {
        return { type, operator: p.op, endDate: p.end?.toISOString() };
      }
      return { type, operator: "EQUALS", startDate: p.start?.toISOString() };
    }

    // custom
    switch (type) {
      case "Before":
        return startDate
          ? { type, operator: "LESS_THAN", startDate: startDate.toISOString() }
          : null;
      case "After":
        return startDate
          ? {
              type,
              operator: "GREATER_THAN",
              startDate: startDate.toISOString(),
            }
          : null;
      case "Between":
        return startDate && endDate
          ? {
              type,
              operator: "BETWEEN",
              startDate: startDate.toISOString(),
              endDate: endDate.toISOString(),
            }
          : null;
      case "Not Between":
        return startDate && endDate
          ? {
              type,
              operator: "NOT_BETWEEN",
              startDate: startDate.toISOString(),
              endDate: endDate.toISOString(),
            }
          : null;
      case "On":
        return startDate
          ? { type, operator: "EQUALS", startDate: startDate.toISOString() }
          : null;
      case "Not On":
        return startDate
          ? { type, operator: "NOTEQUALS", startDate: startDate.toISOString() }
          : null;
      default:
        return null;
    }
  }, [type, startDate, endDate, computePredefined]);

  // Emit when builtFilter changes (preserves previous auto-emit behaviour)
  useEffect(() => {
    onFilterChange(builtFilter);
  }, [builtFilter, onFilterChange]);

  // Initialize from currentFilter when component mounts or when currentFilter changes
  useEffect(() => {
    if (!currentFilter) {
      setType("On");
      setStartDate(undefined);
      setEndDate(undefined);
      return;
    }

    setType(currentFilter.type);
    setStartDate(
      currentFilter.startDate ? new Date(currentFilter.startDate) : undefined
    );
    setEndDate(
      currentFilter.endDate ? new Date(currentFilter.endDate) : undefined
    );
  }, [currentFilter]);

  // convenience text for date inputs
  const labelForSingle = useMemo(() => {
    if (type === "Before") return "Before";
    if (type === "After") return "After";
    if (type === "On") return "Date";
    if (type === "Not On") return "Date";
    return "Date";
  }, [type]);

  // === IMPORTANT: adapt options to SearchSelect's Option shape (id, name) ===
  const searchOptions = useMemo(
    () =>
      TYPE_OPTIONS.map((t) => ({
        id: String(t),
        name: String(t),
      })),
    []
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" onClick={onBack}>
            Back
          </Button>
          <h3 className="text-lg font-medium">{filterTitle}</h3>
        </div>
        <div className="text-sm text-muted">
          {builtFilter
            ? builtFilter.operator === "BETWEEN"
              ? `${format(
                  new Date(builtFilter.startDate!),
                  "dd MMM, yyyy"
                )} — ${format(new Date(builtFilter.endDate!), "dd MMM, yyyy")}`
              : builtFilter.startDate
              ? format(new Date(builtFilter.startDate!), "dd MMM, yyyy")
              : builtFilter.endDate
              ? format(new Date(builtFilter.endDate!), "dd MMM, yyyy")
              : "—"
            : "No filter"}
        </div>
      </div>

      <div className="grid gap-3">
        {/* SearchSelect expects Option[] (id, name) and onValueChange */}
        <SearchSelect
          value={String(type)}
          onValueChange={(v: string | string[]) => {
            // SearchSelect returns id string(s) — for single select we get string
            const selected = Array.isArray(v) ? v[0] : v;
            setType(selected as DateFilter["type"]);
          }}
          options={searchOptions}
          placeholder="Select type"
        />

        {/* Single-date controls */}
        {["Before", "After", "On", "Not On"].includes(type) && (
          <DateInput
            placeholder={labelForSingle}
            value={startDate}
            onChange={(d) => setStartDate(d || undefined)}
          />
        )}

        {/* Between / Not Between */}
        {["Between", "Not Between"].includes(type) && (
          <div className="flex gap-3">
            <DateInput
              placeholder="Start date"
              value={startDate}
              onChange={(d) => setStartDate(d || undefined)}
            />
            <DateInput
              placeholder="End date"
              value={endDate}
              onChange={(d) => setEndDate(d || undefined)}
            />
          </div>
        )}

        {/* Predefined quick selector (compact) */}
        <div className="grid grid-cols-2 gap-2">
          {PREDEFINED.map((p) => (
            <button
              key={p}
              type="button"
              className={`py-2 px-3 text-sm rounded border ${
                type === p ? "bg-blue-50 border-blue-300" : "bg-white"
              }`}
              onClick={() => {
                setType(p as DateFilter["type"]);
                const computed = computePredefined(p);
                setStartDate(computed.start ?? undefined);
                setEndDate(computed.end ?? undefined);
              }}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      <div className="flex justify-end gap-2">
        <Button
          variant="ghost"
          onClick={() => {
            setType("On");
            setStartDate(undefined);
            setEndDate(undefined);
          }}
        >
          Clear
        </Button>
        <Button
          onClick={() => {
            /* intentionally no-op: controller receives changes via onFilterChange */
          }}
        >
          Apply
        </Button>
      </div>
    </div>
  );
}
