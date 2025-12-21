import React, { useState, useEffect, useCallback } from "react";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import MultiSelect from "@/components/ui/MultiSelect";
import BackButton from "@/components/ui/custom/back-button";
import { Paragraph } from "@/components/ui/custom/typography";
import { DropdownFilter, DropdownOption } from "../../types/filter.types";

interface DropdownFilterViewProps {
  onBack: () => void;
  options: DropdownOption[];
  onFilterChange: (filter: DropdownFilter | null) => void;
  currentFilter: DropdownFilter | undefined;
  filterTitle: string;
}

const DropdownFilterView: React.FC<DropdownFilterViewProps> = ({
  onBack,
  options,
  onFilterChange,
  currentFilter,
  filterTitle,
}) => {
  const [filterType, setFilterType] = useState<
    "EQUALS" | "NOTEQUALS" | "IS_ANY_OF" | "IS_NOT_ANY_OF" | null
  >(currentFilter?.type || null);

  const [selectedValues, setSelectedValues] = useState<string[]>(
    currentFilter?.values || []
  );

  useEffect(() => {
    setFilterType(currentFilter?.type || null);
    setSelectedValues(currentFilter?.values || []);
  }, [currentFilter]);

  useEffect(() => {
    if (filterType && selectedValues.length > 0) {
      onFilterChange({ type: filterType, values: selectedValues });
    } else {
      onFilterChange(null);
    }
  }, [filterType, selectedValues, onFilterChange]);

  const handleRadioChange = useCallback(
    (value: "EQUALS" | "NOTEQUALS" | "IS_ANY_OF" | "IS_NOT_ANY_OF") => {
      setFilterType(value);
      setSelectedValues([]);
    },
    []
  );

  const handleValueChange = useCallback((values: string[]) => {
    setSelectedValues(values);
  }, []);

  // Convert DropdownOption[] to MultiSelect Option[]
  const multiSelectOptions = options.map((option) => ({
    label: option.name,
    value: option.name,
  }));

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 mb-4 border-b pb-3 justify-between">
        <Paragraph variant="primary">{filterTitle}</Paragraph>
        <BackButton onClick={onBack} label="Go Back" />
      </div>

      {/* Radio Options */}
      <RadioGroup value={filterType || ""} onValueChange={handleRadioChange}>
        <div className="space-y-4">
          {/* Equals Option */}
          <div className="space-y-2">
            <Label className="flex items-center space-x-2">
              <RadioGroupItem value="EQUALS" />
              <span className="text-gray-600 font-normal">Equals</span>
            </Label>
            {filterType === "EQUALS" && (
              <div className="space-y-2 ml-6">
                <MultiSelect
                  options={multiSelectOptions}
                  selectedValues={selectedValues}
                  onChange={handleValueChange}
                  placeholder={`Select ${filterTitle.toLowerCase()}...`}
                  maxDisplayValues={1}
                  clearable={true}
                  searchPlaceholder="Search options..."
                />
              </div>
            )}
          </div>

          {/* Not Equals Option */}
          <div className="space-y-2">
            <Label className="flex items-center space-x-2">
              <RadioGroupItem value="NOTEQUALS" />
              <span className="text-gray-600 font-normal">Not equals</span>
            </Label>
            {filterType === "NOTEQUALS" && (
              <div className="space-y-2 ml-6">
                <MultiSelect
                  options={multiSelectOptions}
                  selectedValues={selectedValues}
                  onChange={handleValueChange}
                  placeholder={`Select ${filterTitle.toLowerCase()}...`}
                  maxDisplayValues={2}
                  clearable={true}
                  searchPlaceholder="Search options..."
                />
              </div>
            )}
          </div>

          {/* Is Any Of Option */}
          <div className="space-y-2">
            <Label className="flex items-center space-x-2">
              <RadioGroupItem value="IS_ANY_OF" />
              <span className="text-gray-600 font-normal">Is any of</span>
            </Label>
            {filterType === "IS_ANY_OF" && (
              <div className="space-y-2 ml-6">
                <MultiSelect
                  options={multiSelectOptions}
                  selectedValues={selectedValues}
                  onChange={handleValueChange}
                  placeholder={`Select ${filterTitle.toLowerCase()}...`}
                  maxDisplayValues={2}
                  clearable={true}
                  searchPlaceholder="Search options..."
                />
              </div>
            )}
          </div>

          {/* Is Not Any Of Option */}
          <div className="space-y-2">
            <Label className="flex items-center space-x-2">
              <RadioGroupItem value="IS_NOT_ANY_OF" />
              <span className="text-gray-600 font-normal">Is not any of</span>
            </Label>
            {filterType === "IS_NOT_ANY_OF" && (
              <div className="space-y-2 ml-6">
                <MultiSelect
                  options={multiSelectOptions}
                  selectedValues={selectedValues}
                  onChange={handleValueChange}
                  placeholder={`Select ${filterTitle.toLowerCase()}...`}
                  maxDisplayValues={2}
                  clearable={true}
                  searchPlaceholder="Search options..."
                />
              </div>
            )}
          </div>
        </div>
      </RadioGroup>
    </div>
  );
};

export default DropdownFilterView;
