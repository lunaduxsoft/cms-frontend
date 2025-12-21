import React from "react";
import { SearchBar } from "@/components/ui/custom/search-bar";
import { Skeleton } from "@/components/ui/skeleton";
import { Field } from "../../types/form-details.types";
import DraggablePoolField from "../DraggablePoolField";

interface FieldsPoolProps {
  poolSearchQuery: string;
  setPoolSearchQuery: (query: string) => void;
  isLoadingFields: boolean;
  filteredFields: Field[];
  onCheckChange: (isChecked: boolean, field: Field) => void;
  canWrite: boolean;
}

const FieldsPool = React.memo(
  ({
    poolSearchQuery,
    setPoolSearchQuery,
    isLoadingFields,
    filteredFields,
    onCheckChange,
    canWrite,
  }: FieldsPoolProps) => {
    return (
      <div className="w-full lg:w-1/3 lg:border-r pt-[12px] flex flex-col">
        <div className="z-10 border-b px-4">
          <SearchBar
            value={poolSearchQuery}
            onChange={(e) => setPoolSearchQuery(e.target.value)}
            onClear={() => setPoolSearchQuery("")}
            placeholder="Search fields from the pool..."
            className="mb-[11px]"
          />
        </div>
        <div className="space-y-1 overflow-y-auto px-4 mt-4 flex-grow">
          {isLoadingFields ? (
            <div className="space-y-2 mt-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <div
                  key={i}
                  className="flex justify-between items-center border rounded p-3"
                >
                  <div className="flex items-center gap-2">
                    <Skeleton className="h-4 w-4 rounded" />
                    <div>
                      <Skeleton className="h-4 w-32 mb-1" />
                      <Skeleton className="h-3 w-20" />
                    </div>
                  </div>
                  <Skeleton className="h-5 w-5 rounded-sm" />
                </div>
              ))}
            </div>
          ) : filteredFields.length === 0 ? (
            <p className="text-sm text-gray-500 text-center mt-4">
              No fields found
            </p>
          ) : (
            filteredFields.map((field) => (
              <DraggablePoolField
                key={field.id}
                field={field}
                isAlreadyAdded={false}
                onCheckChange={onCheckChange}
                canWrite={canWrite}
              />
            ))
          )}
        </div>
      </div>
    );
  }
);

export default FieldsPool;
