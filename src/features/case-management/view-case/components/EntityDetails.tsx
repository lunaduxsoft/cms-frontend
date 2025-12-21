import React from "react";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";

interface HierarchyItem {
  level_hierarchy: {
    name: string;
  };
  entity: {
    name: string;
  };
}

interface CaseData {
  entity_hierarchy_mapping: HierarchyItem[];
}

interface EntityDetailsProps {
  caseData: CaseData;
  loading: boolean;
}

const EntityDetails: React.FC<EntityDetailsProps> = ({ caseData, loading }) => {
  const skeletonArray = new Array(3).fill(null);

  if (loading) {
    return (
      <div className="space-y-6 mt-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-2 gap-6">
          {skeletonArray.map((_, index) => (
            <div key={index}>
              <Skeleton className="h-4 w-24 mb-2" />
              <Skeleton className="h-4 w-32" />
            </div>
          ))}
        </div>
      </div>
    );
  }
  if (
    !caseData ||
    !caseData.entity_hierarchy_mapping ||
    caseData.entity_hierarchy_mapping.length === 0
  ) {
    return (
      <div className="flex items-center justify-center text-sm">
        No hierarchy data available.
      </div>
    );
  }

  return (
    <div className="space-y-6 mt-3">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-2 gap-6">
        {caseData.entity_hierarchy_mapping.map(
          (item: HierarchyItem, index: number) => (
            <div key={index} className="">
              <div className="flex items-center mb-2">
                <Label>{item.level_hierarchy.name}</Label>
              </div>
              <p className="text-sm">{item.entity.name}</p>
            </div>
          )
        )}
      </div>
    </div>
  );
};

export default EntityDetails;
