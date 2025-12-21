// src/features/case-management/filters/filter-view/TextInputFilterView.tsx
import { useEffect, useState } from "react";
import { TextInputFilter } from "../types/advance-filter.types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";

interface Props {
  onBack: () => void;
  onFilterChange: (filter: TextInputFilter | null) => void;
  currentFilter?: TextInputFilter;
  filterTitle: string;
}

const OPS: TextInputFilter["type"][] = [
  "EQUALS",
  "NOTEQUALS",
  "CONTAINS",
  "NOT_CONTAINS",
];

export default function TextInputFilterView({
  onBack,
  onFilterChange,
  currentFilter,
  filterTitle,
}: Props) {
  const [operator, setOperator] = useState<TextInputFilter["type"]>(
    currentFilter?.type ?? "EQUALS"
  );
  const [value, setValue] = useState<string>(currentFilter?.value ?? "");

  // init from currentFilter
  useEffect(() => {
    setOperator(currentFilter?.type ?? "EQUALS");
    setValue(currentFilter?.value ?? "");
  }, [currentFilter]);

  // emit when valid
  useEffect(() => {
    if (operator && value.trim()) {
      onFilterChange({ type: operator, value: value.trim() });
    } else {
      onFilterChange(null);
    }
  }, [operator, value, onFilterChange]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Button variant="ghost" onClick={onBack}>
            Back
          </Button>
          <h3 className="text-lg font-medium">{filterTitle}</h3>
        </div>
      </div>

      <div className="space-y-3">
        <Label className="text-sm text-muted">Condition</Label>
        <RadioGroup
          value={operator}
          onValueChange={(v) => {
            setOperator(v as TextInputFilter["type"]);
            setValue("");
          }}
        >
          <div className="grid grid-cols-2 gap-2">
            {OPS.map((o) => (
              <Label key={o} className="flex items-center space-x-2">
                <RadioGroupItem value={o} />
                <span className="text-sm">{o.replace(/_/g, " ")}</span>
              </Label>
            ))}
          </div>
        </RadioGroup>

        <div>
          <Input
            placeholder={`Enter ${filterTitle.toLowerCase()}`}
            value={value}
            onChange={(e) => setValue(e.target.value)}
          />
        </div>
      </div>

      <div className="flex justify-end gap-2">
        <Button
          variant="ghost"
          onClick={() => {
            setOperator("EQUALS");
            setValue("");
          }}
        >
          Clear
        </Button>
        <Button
          onClick={() => {
            /* no-op; state is already emitted */
          }}
        >
          Apply
        </Button>
      </div>
    </div>
  );
}
