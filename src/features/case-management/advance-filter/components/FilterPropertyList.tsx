import React from "react";
import FilterPropertyRow from "./FilterPropertyRow";

type Prop = {
  properties: Array<{
    name: string;
    key: string;
    type?: string;
    levelId?: string;
  }>;
  isLoading?: boolean;
  onSelect: (prop: {
    name: string;
    key: string;
    type?: string;
    levelId?: string;
  }) => void;
};

const FilterPropertyList: React.FC<Prop> = ({
  properties,
  isLoading = false,
  onSelect,
}) => {
  if (isLoading)
    return (
      <div className="p-4 text-center text-gray-500">
        Loading filter properties...
      </div>
    );

  if (!properties.length)
    return (
      <div className="p-4 text-center text-gray-500">
        No properties match your search.
      </div>
    );

  return (
    <div>
      {properties.map((p) => (
        <FilterPropertyRow
          key={p.key}
          property={p}
          onClick={() => onSelect(p)}
        />
      ))}
    </div>
  );
};

export default React.memo(FilterPropertyList);
