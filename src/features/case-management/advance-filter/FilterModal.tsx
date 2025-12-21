import React from "react";
import SheetModal from "@/components/ui/custom/sheet-modal";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { Paragraph, SmallText } from "@/components/ui/custom/typography";
import { SearchBar } from "@/components/ui/custom/search-bar";
import { useFilterController } from "./hooks/useFilterController";
import { FilterView } from "./FilterView";
import FilterPropertyList from "./components/FilterPropertyList";
import FilterGroupCard from "./components/FilterGroupCard";
import DateFilterView from "./filter-view/DateFilterView";
import TextInputFilterView from "./filter-view/TextInputFilterView";
import DropdownFilterView from "./filter-view/DropdownFilterView";

interface FilterModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const FilterModal: React.FC<FilterModalProps> = ({ isOpen, onClose }) => {
  const c = useFilterController(onClose);

  if (!isOpen) return null;

  return (
    <SheetModal title="All filters" isOpen={isOpen} onClose={onClose}>
      <div className="p-6 h-full overflow-y-auto">
        {c.view === FilterView.Initial && (
          <div className="space-y-4">
            <div className="flex justify-between items-center mb-0">
              <Paragraph>Advanced filters ({c.totalFiltersCount})</Paragraph>

              {c.appliedFilterGroups.length > 0 && (
                <button
                  onClick={c.clearAll}
                  className="text-red text-sm hover:text-red-700 hover:underline"
                >
                  Clear all
                </button>
              )}
            </div>

            {c.appliedFilterGroups.length > 0 ? (
              <div className="pt-3 space-y-4">
                {c.appliedFilterGroups.map((group, index) => (
                  <div key={group.id} className="space-y-3">
                    {/* OR label */}
                    {index > 0 && (
                      <div className="text-left">
                        <span className="bg-gray-100 px-3 py-1 rounded text-sm font-medium text-gray-600">
                          OR
                        </span>
                      </div>
                    )}

                    <FilterGroupCard
                      group={group}
                      onEdit={(id) => {
                        c.setCurrentEditingGroupId(id);
                        c.setInternalActiveFilters(group.filters);
                        c.setView(FilterView.AddFilterList);
                      }}
                      onClone={(id) => {
                        console.log(id);
                      }}
                      onDelete={(id) => {
                        const { store } = require("@/store/store");
                        const {
                          removeFilterGroup,
                          clearFilterSearchResults,
                        } = require("@/store/case-management/filters/filtersSlice");

                        store.dispatch(removeFilterGroup(id));

                        if (c.appliedFilterGroups.length === 1) {
                          store.dispatch(clearFilterSearchResults());
                          c.setInternalActiveFilters({});
                          c.setCurrentEditingGroupId(null);
                        }
                      }}
                      onRemoveFilter={(groupId, key) => {
                        const { store } = require("@/store/store");
                        const {
                          removeFilterFromGroup,
                        } = require("@/store/case-management/filters/filtersSlice");

                        store.dispatch(
                          removeFilterFromGroup({ groupId, filterKey: key })
                        );
                      }}
                      formatDisplay={() => ({
                        filterLabel: "",
                        displayValue: "",
                        operator: "",
                      })}
                    />
                  </div>
                ))}

                <Button
                  variant="outline"
                  className="mx-4"
                  onClick={() => {
                    const { store } = require("@/store/store");
                    const {
                      addFilterGroup,
                    } = require("@/store/case-management/filters/filtersSlice");

                    if (Object.keys(c.internalActiveFilters).length > 0) {
                      store.dispatch(addFilterGroup(c.internalActiveFilters));
                      c.setInternalActiveFilters({});
                    }

                    c.setView(FilterView.AddFilterList);
                  }}
                >
                  + OR
                </Button>
              </div>
            ) : (
              <div className="text-left space-y-4">
                <SmallText variant="muted">No filters added.</SmallText>
                <Button onClick={() => c.setView(FilterView.AddFilterList)}>
                  <Plus className="w-4 h-4" />
                  Add filter
                </Button>
              </div>
            )}
          </div>
        )}

        {c.view === FilterView.AddFilterList && (
          <div>
            <Paragraph className="mb-2">Table Properties</Paragraph>

            <SearchBar
              value={c.searchTerm}
              onChange={(e) => c.setSearchTerm(e.target.value)}
              onClear={() => c.setSearchTerm("")}
              placeholder="Search fields from the pool..."
              className="mb-2"
            />

            <FilterPropertyList
              properties={c.filteredProperties}
              isLoading={false}
              onSelect={(prop) => c.handleFilterSelection(prop.key, prop.type)}
            />
          </div>
        )}

        {c.view === FilterView.DateFilter && (
          <DateFilterView
            onBack={() => c.setView(FilterView.AddFilterList)}
            onFilterChange={(f) =>
              c.setInternalActiveFilters((p) => ({
                ...p,
                [c.currentFilterKey!]: f,
              }))
            }
            currentFilter={
              c.currentFilterKey
                ? (c.internalActiveFilters[c.currentFilterKey] as any)
                : undefined
            }
            filterTitle={
              c.currentFilterKey === "createdAt" ? "Created at" : "Updated at"
            }
          />
        )}

        {c.view === FilterView.DropdownFilter && c.currentFilterKey && (
          <DropdownFilterView
            onBack={() => c.setView(FilterView.AddFilterList)}
            options={c.getDropdownOptions(c.currentFilterKey)}
            onFilterChange={(f) =>
              c.setInternalActiveFilters((p) => ({
                ...p,
                [c.currentFilterKey!]: f,
              }))
            }
            currentFilter={c.internalActiveFilters[c.currentFilterKey] as any}
            filterTitle={c.currentFilterKey}
          />
        )}

        {c.view === FilterView.TextInputFilter && (
          <TextInputFilterView
            onBack={() => c.setView(FilterView.AddFilterList)}
            onFilterChange={(f) =>
              c.setInternalActiveFilters((p) => ({ ...p, caseId: f }))
            }
            currentFilter={c.internalActiveFilters.caseId as any}
            filterTitle="Case ID"
          />
        )}

        <div className="mt-4 flex justify-end gap-2">
          <Button variant="ghost" onClick={c.clearAll}>
            Clear all
          </Button>
          <Button onClick={c.saveGroup}>Save</Button>
          <Button onClick={c.applySearch} disabled={c.isSearchLoading}>
            {c.isSearchLoading ? "Searching..." : "Search"}
          </Button>
        </div>
      </div>
    </SheetModal>
  );
};

export default FilterModal;
