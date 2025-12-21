import React from "react";
import { Plus } from "lucide-react";
import { EntityLevelAccordionProps } from "../../types/entity-hierarchy.types";
import { EntityHierarchyDataTable } from "@/components/table/EntityHierarchyDataTable";
import { ExpandableSearchBar } from "@/components/ui/custom/expandable-searchbar";
import {
  Accordion,
  AccordionItem,
} from "@/components/ui/custom/custom-accordion";
import { Button } from "@/components/ui/button";

const EntityLevelAccordion: React.FC<EntityLevelAccordionProps> = ({
  levels,
  entityData,
  canWrite,
  columns,
  onAddNew,
  onRowClick,
  pagination,
  setPagination,
  search,
  setSearch,
}) => {
  return (
    <Accordion
      initialExpanded={[`item-${levels[0]?.level_hierarchy}`]}
      allowMultiple
    >
      {levels
        .sort((a, b) => a.level_hierarchy - b.level_hierarchy)
        .map((level) => {
          const levelHierarchyStr = String(level.level_hierarchy);
          const levelData = entityData[level.level_hierarchy];
          const itemKey = `item-${level.level_hierarchy}`;

          const currentPagination = pagination[levelHierarchyStr] || {
            pageIndex: 0,
            pageSize: 10,
          };

          return (
            <AccordionItem
              key={itemKey}
              itemKey={itemKey}
              label={level.name}
              extraActions={
                <div
                  className="flex items-center gap-3"
                  onClick={(e) => e.stopPropagation()}
                >
                  <ExpandableSearchBar
                    value={search[levelHierarchyStr] || ""}
                    onSearchChange={(value) =>
                      setSearch((prev) => ({
                        ...prev,
                        [levelHierarchyStr]: value,
                      }))
                    }
                    placeholder={`Search ${level.name}...`}
                  />
                  {canWrite && (
                    <Button
                      onClick={(e) => {
                        e.stopPropagation();
                        onAddNew(e, itemKey);
                      }}
                    >
                      <Plus className="h-4 w-4" />
                      Add New
                    </Button>
                  )}
                </div>
              }
            >
              <EntityHierarchyDataTable
                data={levelData?.data || []}
                isLoading={levelData?.isLoading}
                columnConfig={{ columns, showColumnVisibilityToggle: false }}
                paginationConfig={{
                  pagination: currentPagination,
                  onPaginationChange: (updater) => {
                    const newPagination =
                      typeof updater === "function"
                        ? updater(currentPagination)
                        : updater;
                    setPagination((prev) => ({
                      ...prev,
                      [levelHierarchyStr]: newPagination,
                    }));
                  },
                  pageCount: levelData?.paginationInfo?.totalPages ?? -1,
                  totalRecords: levelData?.paginationInfo?.totalRecords ?? 0,
                }}
                searchConfig={{
                  searchQuery: search[levelHierarchyStr] || "",
                  onSearchChange: (value) => {
                    setSearch((prev) => ({
                      ...prev,
                      [levelHierarchyStr]: value,
                    }));
                  },
                  manualFiltering: true,
                }}
                toolbarConfig={{
                  filter: false,
                }}
                displayConfig={{
                  onRowClick: onRowClick,
                  mainClass: "min-h-[300px]",
                  showHeaderTopBorder: false,
                  showHeaderBottomBorder: true,
                }}
                visibilityConfig={{
                  hideTopbar: true,
                }}
              />
            </AccordionItem>
          );
        })}
    </Accordion>
  );
};

export default EntityLevelAccordion;
