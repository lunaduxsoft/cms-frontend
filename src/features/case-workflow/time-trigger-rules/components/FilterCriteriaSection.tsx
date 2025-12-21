import React, { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { SmallText } from "@/components/ui/custom/typography";

const BEFORE_AFTER_OPTIONS = [
  { value: "Before", label: "Before" },
  { value: "After", label: "After" },
  { value: "On", label: "On" },
];

const FilterCriteriaSection: React.FC = () => {
  const [activeFilter, setActiveFilter] = useState("tat");
  const [tatDays, setTatDays] = useState("01");

  return (
    <div className="space-y-2 pt-4">
      <div className="flex items-center space-x-4">
        <RadioGroup
          value={activeFilter}
          onValueChange={() => setActiveFilter("tat")}
          className="flex items-center"
        >
          <RadioGroupItem value="tat" id="filter-tat" />
        </RadioGroup>
        <Label
          htmlFor="filter-tat"
          className={`cursor-pointer ${
            activeFilter === "tat" ? "text-black" : "text-gray-500"
          }`}
        >
          If TAT date matches
        </Label>
        <Select defaultValue="Before" disabled={activeFilter !== "tat"}>
          <SelectTrigger className="w-28 mx-2">
            <SelectValue placeholder="Before" />
          </SelectTrigger>
          <SelectContent>
            {BEFORE_AFTER_OPTIONS.map((opt) => (
              <SelectItem key={opt.value} value={opt.value}>
                {opt.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Input
          className="w-16"
          type="number"
          min={0}
          max={999}
          value={tatDays}
          onChange={(e) => setTatDays(e.target.value)}
          disabled={activeFilter !== "tat"}
        />
        <SmallText>Days from today</SmallText>
      </div>
    </div>
  );
};

export default FilterCriteriaSection;
