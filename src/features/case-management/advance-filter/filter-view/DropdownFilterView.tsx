// src/features/case-management/filters/filter-view/DropdownFilterView.tsx
import { useEffect, useMemo, useState } from "react";
import { DropdownFilter } from "../types/advance-filter.types";
import { Button } from "@/components/ui/button";
import MultiSelect from "@/components/ui/MultiSelect"; // keep existing powerful component if present
import { Paragraph } from "@/components/ui/custom/typography";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";

interface Props {
  onBack: () => void;
  options: Array<{ id: string | number; name: string }>;
  onFilterChange: (filter: DropdownFilter | null) => void;
  currentFilter?: DropdownFilter;
  filterTitle: string;
}

const OPERS: DropdownFilter["type"][] = [
  "EQUALS",
  "NOTEQUALS",
  "IS_ANY_OF",
  "IS_NOT_ANY_OF",
];

export default function DropdownFilterView({
  onBack,
  options,
  onFilterChange,
  currentFilter,
  filterTitle,
}: Props) {
  const [operator, setOperator] = useState<DropdownFilter["type"]>(
    currentFilter?.type ?? "EQUALS"
  );
  const [values, setValues] = useState<string[]>(currentFilter?.values ?? []);

  // convert incoming options to MultiSelect shape (if necessary)
  const msOptions = useMemo(
    () => options.map((o) => ({ label: o.name, value: o.name })),
    [options]
  );

  // keep external state in sync when currentFilter updates
  useEffect(() => {
    setOperator(currentFilter?.type ?? "EQUALS");
    setValues(currentFilter?.values ?? []);
  }, [currentFilter]);

  // emit filter when valid
  useEffect(() => {
    if (operator && values.length > 0) {
      onFilterChange({ type: operator, values });
    } else {
      onFilterChange(null);
    }
  }, [operator, values, onFilterChange]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Button variant="ghost" onClick={onBack}>
            Back
          </Button>
          <Paragraph className="text-lg font-medium">{filterTitle}</Paragraph>
        </div>
      </div>

      <div className="space-y-3">
        <Label className="text-sm text-muted">Condition</Label>
        <RadioGroup
          value={operator}
          onValueChange={(v) => {
            setOperator(v as DropdownFilter["type"]);
            setValues([]);
          }}
        >
          <div className="grid grid-cols-2 gap-2">
            {OPERS.map((o) => (
              <Label key={o} className="flex items-center space-x-2">
                <RadioGroupItem value={o} />
                <span className="text-sm">{o.replace(/_/g, " ")}</span>
              </Label>
            ))}
          </div>
        </RadioGroup>

        <div>
          <Label className="text-sm text-muted">Options</Label>
          {/* Use your MultiSelect (supports search + clear) */}
          <MultiSelect
            options={msOptions}
            selectedValues={values}
            onChange={(vals) => setValues(vals)}
            placeholder={`Select ${filterTitle.toLowerCase()}...`}
            clearable
            searchPlaceholder="Search..."
          />
        </div>
      </div>

      <div className="flex justify-end gap-2">
        <Button
          variant="ghost"
          onClick={() => {
            setOperator("EQUALS");
            setValues([]);
          }}
        >
          Clear
        </Button>
        <Button
          onClick={() => {
            /* controlled: state already applied via effect */
          }}
        >
          Apply
        </Button>
      </div>
    </div>
  );
}
