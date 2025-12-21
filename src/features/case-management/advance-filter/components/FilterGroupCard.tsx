import React from "react";
import { X } from "lucide-react";
import { FilterGroup } from "../types/advance-filter.types";

type Props = {
  group: FilterGroup;
  onEdit: (id: string) => void;
  onClone: (id: string) => void;
  onDelete: (id: string) => void;
  onRemoveFilter: (groupId: string, key: string) => void;
  formatDisplay: (
    key: string,
    value: any
  ) => {
    filterLabel: string;
    displayValue: string;
    operator: string;
  };
};

const FilterGroupCard: React.FC<Props> = ({
  group,
  onEdit,
  onClone,
  onDelete,
  onRemoveFilter,
  formatDisplay,
}) => {
  return (
    <div className="border rounded-md p-4 space-y-3">
      {Object.entries(group.filters).map(([key, value], idx) => {
        const { filterLabel, displayValue, operator } = formatDisplay(
          key,
          value
        );

        return (
          <div key={key} className="space-y-2 border-b pb-3">
            {idx > 0 && (
              <div className="text-sm text-gray-600 font-medium border-b pb-4">
                And
              </div>
            )}

            <div className="bg-white p-1 flex items-center justify-between">
              <div className="flex items-center gap-5">
                <span className="text-primary text-sm">{filterLabel}</span>
                <span className="text-muted text-sm">{operator}</span>
                <span className="text-sm">{displayValue}</span>
              </div>

              <button
                onClick={() => onRemoveFilter(group.id, key)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        );
      })}

      <div className="flex gap-2 pt-2 justify-between">
        <button onClick={() => onEdit(group.id)} className="btn">
          + AND
        </button>

        <div className="flex justify-end gap-2">
          <button
            onClick={() => onClone(group.id)}
            className="text-muted text-sm"
          >
            Clone
          </button>
          <button
            onClick={() => onDelete(group.id)}
            className="text-red text-sm"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
};

export default React.memo(FilterGroupCard);
