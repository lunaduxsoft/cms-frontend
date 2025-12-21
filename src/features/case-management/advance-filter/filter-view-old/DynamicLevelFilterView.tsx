import React, { useState, useEffect, useCallback } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { ChevronLeft } from "lucide-react";
import { EntityData } from "../types";

interface DynamicLevelFilterViewProps {
  onBack: () => void;
  levelName: string;
  levelEntities: EntityData[];
  onFilterChange: (selectedEntities: string[] | null) => void;
  currentSelectedEntities: string[];
}

const DynamicLevelFilterView: React.FC<DynamicLevelFilterViewProps> = ({
  onBack,
  levelName,
  levelEntities,
  onFilterChange,
  currentSelectedEntities,
}) => {
  const [selectedEntities, setSelectedEntities] = useState<string[]>(
    currentSelectedEntities
  );

  useEffect(() => {
    setSelectedEntities(currentSelectedEntities);
  }, [currentSelectedEntities]);

  useEffect(() => {
    onFilterChange(selectedEntities.length > 0 ? selectedEntities : null);
  }, [selectedEntities, onFilterChange]);

  const handleCheckboxChange = useCallback(
    (entityName: string, checked: boolean) => {
      if (checked) {
        setSelectedEntities((prev) => [...prev, entityName]);
      } else {
        setSelectedEntities((prev) =>
          prev.filter((name) => name !== entityName)
        );
      }
    },
    []
  );

  return (
    <div>
      <div className="flex items-center gap-3 mb-4 border-b pb-4">
        <div onClick={onBack} className="cursor-pointer">
          <ChevronLeft className="h-5 w-5" />
        </div>
        <h3 className="font-medium">Filter by {levelName}</h3>{" "}
      </div>
      <div className="space-y-6 max-h-60 overflow-y-auto pr-2">
        {levelEntities.length > 0 ? (
          levelEntities.map((entity) => (
            <div key={entity.id} className="flex items-center space-x-2">
              <Checkbox
                id={`entity-${entity.id}`}
                checked={selectedEntities.includes(entity.name)}
                onCheckedChange={(checked) =>
                  handleCheckboxChange(entity.name, Boolean(checked))
                }
              />
              <label
                htmlFor={`entity-${entity.id}`}
                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
              >
                {entity.name}
              </label>
            </div>
          ))
        ) : (
          <p className="text-muted text-sm">
            No entities available for this level.
          </p>
        )}
      </div>
    </div>
  );
};

export default DynamicLevelFilterView;
