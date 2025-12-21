import React, { useState, useEffect, useCallback } from "react";
import { IoArrowBackCircle } from "react-icons/io5";
import { Pencil } from "lucide-react";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { TextInputFilter } from "../types";

interface TextInputFilterViewProps {
  onBack: () => void;
  onFilterChange: (filter: TextInputFilter | null) => void;
  currentFilter: TextInputFilter | undefined;
  filterTitle: string;
}

const TextInputFilterView: React.FC<TextInputFilterViewProps> = ({
  onBack,
  onFilterChange,
  currentFilter,
  filterTitle,
}) => {
  const [filterType, setFilterType] = useState<"EQUALS" | "NOTEQUALS" | "CONTAINS" | "NOT_CONTAINS" | null>(
    currentFilter?.type || null
  );
  const [inputValue, setInputValue] = useState<string>(
    currentFilter?.value || ""
  );

  useEffect(() => {
    setFilterType(currentFilter?.type || null);
    setInputValue(currentFilter?.value || "");
  }, [currentFilter]);

  useEffect(() => {
    if (filterType && inputValue.trim()) {
      onFilterChange({ type: filterType, value: inputValue.trim() });
    } else {
      onFilterChange(null);
    }
  }, [filterType, inputValue, onFilterChange]);

  const handleRadioChange = useCallback((value: "EQUALS" | "NOTEQUALS" | "CONTAINS" | "NOT_CONTAINS") => {
    setFilterType(value);
    setInputValue("");
  }, []);

  const handleInputChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    setInputValue(event.target.value);
  }, []);

  return (
    <div className="space-y-6">

      <div className="flex items-center gap-3 mb-6 border-b pb-4">
        <div onClick={onBack} className="cursor-pointer flex items-center gap-2">
          <IoArrowBackCircle className="h-5 w-5 text-gray-600" />
          <span className="text-sm text-gray-600 font-normal">Back</span>
        </div>
      </div>

      <div className="flex items-center gap-3 mb-6 border-b pb-4">
        <h3 className="text-blue-500 font-medium">{filterTitle}</h3>
        <Pencil onClick={onBack} className="h-4 w-4 ml-auto text-blue-500 ml-2" />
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
              <div className="ml-6">
                <Input
                  type="text"
                  placeholder={`Enter ${filterTitle.toLowerCase()}`}
                  value={inputValue}
                  onChange={handleInputChange}
                  className="w-full"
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
              <div className="ml-6">
                <Input
                  type="text"
                  placeholder={`Enter ${filterTitle.toLowerCase()}`}
                  value={inputValue}
                  onChange={handleInputChange}
                  className="w-full"
                />
              </div>
            )}
          </div>

          {/* Contains Option */}
          <div className="space-y-2">
            <Label className="flex items-center space-x-2">
              <RadioGroupItem value="CONTAINS" />
              <span className="text-gray-600 font-normal">Contains</span>
            </Label>
            {filterType === "CONTAINS" && (
              <div className="ml-6">
                <Input
                  type="text"
                  placeholder={`Enter ${filterTitle.toLowerCase()}`}
                  value={inputValue}
                  onChange={handleInputChange}
                  className="w-full"
                />
              </div>
            )}
          </div>

          {/* Not Contains Option */}
          <div className="space-y-2">
            <Label className="flex items-center space-x-2">
              <RadioGroupItem value="NOT_CONTAINS" />
              <span className="text-gray-600 font-normal">Not contains</span>
            </Label>
            {filterType === "NOT_CONTAINS" && (
              <div className="ml-6">
                <Input
                  type="text"
                  placeholder={`Enter ${filterTitle.toLowerCase()}`}
                  value={inputValue}
                  onChange={handleInputChange}
                  className="w-full"
                />
              </div>
            )}
          </div>
        </div>
      </RadioGroup>
    </div>
  );
};

export default TextInputFilterView;