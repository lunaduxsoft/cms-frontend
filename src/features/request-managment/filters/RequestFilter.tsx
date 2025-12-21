import SheetModal from "@/components/ui/custom/sheet-modal";
import { Paragraph, SmallText } from "@/components/ui/custom/typography";
import {
  addFilterGroup,
  clearAppliedFilters,
  clearFilterSearchResults,
  cloneFilterGroup,
  removeFilterFromGroup,
  removeFilterGroup,
  setFilterSearchResults,
  updateFilterGroup,
  useGetFilterMetadataQuery,
  useSearchWithFiltersMutation,
} from "@/store/request-management/requestFilterApiSlice";
import { AppDispatch, RootState } from "@/store/store";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  ActiveFilters,
  DateFilter,
  DropdownFilter,
  DropdownOption,
  FilterView,
} from "../types/filter.types";
import { Button } from "@/components/ui/button";
import { Plus, X } from "lucide-react";
import { SearchBar } from "@/components/ui/custom/search-bar";
import DateFilterView from "./views/DateFilter";
import { useSheetModalProps } from "./hooks/useSheetModalProps";
import { format } from "date-fns";
import DropdownFilterView from "./views/DropdownFilterView";
import { RequestStatuses } from "@/data/enums/request-management.enums";

interface FilterProps {
  isOpen: boolean;
  onClose: () => void;
}

const RequestFilter: React.FC<FilterProps> = ({ isOpen, onClose }) => {
  const dispatch = useDispatch<AppDispatch>();
  const [view, setView] = useState(FilterView.Initial);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentFilterKey, setCurrentFilterKey] = useState<string | null>(null);

  const [internalActiveFilters, setInternalActiveFilters] =
    useState<ActiveFilters>({});
  const [currentEditingGroupId, setCurrentEditingGroupId] = useState<
    string | null
  >(null);
  const { data: filterMetadataResponse, isLoading: isLoadingFilterMetadata } =
    useGetFilterMetadataQuery();
  const { appliedFilterGroups } = useSelector(
    (state: RootState) => state.requestFilters
  );
  const totalFiltersCount = useMemo(() => {
    return appliedFilterGroups.reduce(
      (total, group) => total + Object.keys(group.filters).length,
      0
    );
  }, [appliedFilterGroups]);

  useEffect(() => {
    setView(FilterView.Initial);
  }, [isOpen]);

  const [searchWithFilters, { isLoading: isSearchLoading }] =
    useSearchWithFiltersMutation();

  const getOptionDisplayName = (option: any, metadata: any): string => {
    if (metadata.reference === "user") {
      const fullName = [option.first_name, option.middle_name, option.last_name]
        .filter(Boolean)
        .join(" ");
      return fullName || option.name;
    }
    return option.name;
  };

  const getDropdownOptions = useCallback(
    (filterKey: string): DropdownOption[] => {
      if (filterKey === "status") {
        return Object.values(RequestStatuses).map((status) => ({
          id: status,
          name: status,
        }));
      }
      if (!filterMetadataResponse?.data) return [];

      const metadata = filterMetadataResponse.data.find((item) => {
        const transformedKey = transformFieldNameToKey(item.name);
        return transformedKey === filterKey;
      });

      if (metadata?.values) {
        return metadata.values.map((option) => ({
          id: option.id,
          name: getOptionDisplayName(option, metadata),
        }));
      }

      return [];
    },
    [filterMetadataResponse]
  );

  const transformFieldNameToKey = (fieldName: string): string => {
    switch (fieldName) {
      case "created_at":
        return "createdAt";
      case "updated_at":
        return "updatedAt";
      case "submittor":
        return "submittor";
      case "approver":
        return "approver";
      case "status":
        return "status";
      default:
        return fieldName;
    }
  };

  const filteredProperties = useMemo(() => {
    if (!filterMetadataResponse?.data) return [];

    const dynamicProperties = filterMetadataResponse.data
      .filter((m) => m.name !== "form_type_id") // ✅ exclude form_type_id
      .map((metadata) => {
        let displayName = metadata.name;
        let filterKey = metadata.name;

        switch (metadata.name) {
          case "created_at":
            displayName = "Created At";
            filterKey = "createdAt";
            break;
          case "updated_at":
            displayName = "Updated At";
            filterKey = "updatedAt";
            break;
          case "status":
            displayName = "Status";
            filterKey = "status";
            break;
          default:
            displayName =
              metadata.name.charAt(0).toUpperCase() + metadata.name.slice(1);
        }

        return {
          name: displayName,
          key: filterKey,
          type: metadata.type,
          metadata,
        };
      });

    return dynamicProperties.filter((prop) =>
      prop.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [filterMetadataResponse, searchTerm]);

  const handleBackToFilterList = useCallback(() => {
    setView(FilterView.AddFilterList);
    setCurrentFilterKey(null);
  }, []);

  const handleDateFilterChange = useCallback(
    (filter: DateFilter | null) => {
      if (
        currentFilterKey === "createdAt" ||
        currentFilterKey === "updatedAt"
      ) {
        setInternalActiveFilters((prev) => {
          const newFilters = { ...prev };

          if (filter) {
            newFilters[currentFilterKey] = filter;
          } else {
            delete newFilters[currentFilterKey];
          }

          return newFilters;
        });
      }
    },
    [currentFilterKey]
  );

  const handleFilterSelection = useCallback(
    (filterKey: string, filterType?: string) => {
      setCurrentFilterKey(filterKey);
      if (filterKey === "createdAt" || filterKey === "updatedAt") {
        setView(FilterView.DateFilter);
      } else if (filterType === "DROPDOWN SINGLE") {
        setView(FilterView.DropdownFilter);
      }
    },
    []
  );
  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(event.target.value);
  };
  const handleClearSearch = () => {
    setSearchTerm("");
  };

  const handleClearAllFilters = useCallback(() => {
    dispatch(clearAppliedFilters());
    dispatch(clearFilterSearchResults());
    setInternalActiveFilters({});
    setCurrentEditingGroupId(null);
  }, [dispatch]);

  const handleCreateFromInitialView = useCallback(async () => {
    // This should only be called from FilterView.Initial
    const transformedFilterGroups = appliedFilterGroups.map((group) => ({
      filters: Object.entries(group.filters).map(([key, value]) => {
        // Get the api_key from filter metadata and determine if it's entity level
        let column = key;
        const filter_type = "CASE"; // Default to CASE

        if (filterMetadataResponse?.data) {
          const metadata = filterMetadataResponse.data.find((item) => {
            // Check for regular fields
            const transformedKey = transformFieldNameToKey(item.name);
            return transformedKey === key;
          });

          if (metadata?.api_key) {
            column = metadata.api_key;
          }
        }

        let transformedValue: any[] = [];
        let operator = value.type as string;

        if ("startDate" in value) {
          const dateFilter = value as DateFilter;

          // Map the date filter type to the appropriate operator
          switch (dateFilter.type) {
            case "Before":
              operator = "LESS_THAN";
              break;
            case "After":
              operator = "GREATER_THAN";
              break;
            case "Between":
              operator = "BETWEEN";
              break;
            case "Not Between":
              operator = "NOT_BETWEEN";
              break;
            case "On":
              operator = "EQUALS";
              break;
            case "Not On":
              operator = "NOTEQUALS";
              break;
            case "Today":
              operator = "EQUALS";
              break;
            case "Tomorrow":
              operator = "EQUALS";
              break;
            case "Yesterday":
              operator = "EQUALS";
              break;
            case "Tomorrow Onwards":
              operator = "GREATER_THAN_OR_EQUAL";
              break;
            case "Till Yesterday":
              operator = "LESS_THAN_OR_EQUAL";
              break;
            case "Last Month":
            case "This Month":
            case "Next Month":
            case "Last Week":
            case "This Week":
            case "Next Week":
              operator = "BETWEEN";
              break;
            default:
              operator = dateFilter.operator;
          }

          if (
            dateFilter.operator === "BETWEEN" ||
            dateFilter.operator === "NOT_BETWEEN" ||
            [
              "Last Month",
              "This Month",
              "Next Month",
              "Last Week",
              "This Week",
              "Next Week",
            ].includes(dateFilter.type)
          ) {
            transformedValue = [
              dateFilter.startDate,
              dateFilter.endDate,
            ].filter(Boolean) as string[];
          } else {
            transformedValue = [dateFilter.startDate].filter(
              Boolean
            ) as string[];
          }
        } else if ("values" in value) {
          const dropdownFilter = value as DropdownFilter;
          const selectedOptions = getDropdownOptions(key).filter((opt) =>
            dropdownFilter.values.includes(opt.name)
          );
          transformedValue = selectedOptions.map((opt) => opt.id);
        }

        return {
          column,
          operator,
          value: transformedValue,
          filter_type,
        };
      }),
    }));

    const filterPayload = {
      filterGroups: transformedFilterGroups,
    };

    try {
      // Call the API
      const result = await searchWithFilters(filterPayload).unwrap();

      // Store results in Redux instead of just logging
      dispatch(
        setFilterSearchResults({
          data: result.data || [],
          pagination: result.pagination,
          totalRecords: result.pagination.totalRecords,
          totalPages: result.pagination.totalPages,
        })
      );

      onClose();
    } catch (error) {
      console.error("Filter search failed:", error);
      // Handle error appropriately
      // You might want to show a toast notification or error message
    }
  }, [
    appliedFilterGroups,
    getDropdownOptions,
    searchWithFilters,
    onClose,
    dispatch,
    filterMetadataResponse,
  ]);

  const handleSaveFromFilterList = useCallback(() => {
    if (Object.keys(internalActiveFilters).length === 0) return;

    if (currentEditingGroupId) {
      dispatch(
        updateFilterGroup({
          groupId: currentEditingGroupId,
          filters: internalActiveFilters,
        })
      );
    } else {
      dispatch(addFilterGroup(internalActiveFilters));
    }

    // Reset
    setInternalActiveFilters({});
    setCurrentEditingGroupId(null);

    // ✅ Always return to initial view
    setView(FilterView.Initial);
  }, [currentEditingGroupId, internalActiveFilters, dispatch]);

  const handleSaveFromDateFilter = useCallback(() => {
    // Do nothing if no filter selected
    if (!currentFilterKey || !internalActiveFilters[currentFilterKey]) return;

    // If editing an existing group
    if (currentEditingGroupId) {
      dispatch(
        updateFilterGroup({
          groupId: currentEditingGroupId,
          filters: internalActiveFilters,
        })
      );
    } else {
      // ✅ Create a NEW filter group
      dispatch(addFilterGroup(internalActiveFilters));
    }

    // Reset states
    setInternalActiveFilters({});
    setCurrentEditingGroupId(null);
    setCurrentFilterKey(null);

    // ✅ Go to initial grouped view (not AddFilterList)
    setView(FilterView.Initial);
  }, [
    currentFilterKey,
    internalActiveFilters,
    currentEditingGroupId,
    dispatch,
  ]);

  const handleSaveFromDropdownFilter = useCallback(() => {
    // Just go back to filter list, the filter change is already handled
    setView(FilterView.AddFilterList);
  }, []);

  const activeFilterCount = useMemo(
    () => Object.keys(internalActiveFilters).length,
    [internalActiveFilters]
  );

  const handleOrClick = useCallback(() => {
    // Save current internal filters as new group
    if (Object.keys(internalActiveFilters).length > 0) {
      dispatch(addFilterGroup(internalActiveFilters));
      setInternalActiveFilters({});
    }
    setView(FilterView.AddFilterList);
  }, [internalActiveFilters, dispatch]);

  const formatFilterDisplay = (key: string, value: any) => {
    let displayValue: string = "Applied";
    let filterLabel: string = key.charAt(0).toUpperCase() + key.slice(1);
    let operator: string = "Is";

    // Set filter label
    switch (key) {
      case "createdAt":
        filterLabel = "Created At";
        break;
      case "updatedAt":
        filterLabel = "Updated At";
        break;
      case "productType":
        filterLabel = "Product Type";
        break;
      case "department":
        filterLabel = "Department";
        break;
      case "fraudNature":
        filterLabel = "Incident Categorisation";
        break;
      case "caseId":
        filterLabel = "Case ID";
        break;
      default:
        filterLabel = key.charAt(0).toUpperCase() + key.slice(1);
        break;
    }

    // Handle different value types
    if (Array.isArray(value)) {
      operator = "Is";
      displayValue = value.length > 0 ? value.join(", ") : "None selected";
    } else if (typeof value === "object" && value !== null && "type" in value) {
      if ("startDate" in value) {
        // Date filter handling
        const dateFilter = value as DateFilter;
        switch (dateFilter.type) {
          case "Before":
            operator = "Before";
            displayValue = dateFilter.startDate
              ? format(new Date(dateFilter.startDate), "dd MMM, yyyy")
              : "N/A";
            break;
          case "After":
            operator = "After";
            displayValue = dateFilter.startDate
              ? format(new Date(dateFilter.startDate), "dd MMM, yyyy")
              : "N/A";
            break;
          case "Between":
            operator = "Between";
            displayValue = `${
              dateFilter.startDate
                ? format(new Date(dateFilter.startDate), "dd MMM, yyyy")
                : "N/A"
            } and ${
              dateFilter.endDate
                ? format(new Date(dateFilter.endDate), "dd MMM, yyyy")
                : "N/A"
            }`;
            break;
          case "Not Between":
            operator = "Not Between";
            displayValue = `${
              dateFilter.startDate
                ? format(new Date(dateFilter.startDate), "dd MMM, yyyy")
                : "N/A"
            } and ${
              dateFilter.endDate
                ? format(new Date(dateFilter.endDate), "dd MMM, yyyy")
                : "N/A"
            }`;
            break;
          case "On":
            operator = "On";
            displayValue = dateFilter.startDate
              ? format(new Date(dateFilter.startDate), "dd MMM, yyyy")
              : "N/A";
            break;
          case "Not On":
            operator = "Not On";
            displayValue = dateFilter.startDate
              ? format(new Date(dateFilter.startDate), "dd MMM, yyyy")
              : "N/A";
            break;
          case "Today":
            operator = "Is";
            displayValue = "Today";
            break;
          case "Tomorrow":
            operator = "Is";
            displayValue = "Tomorrow";
            break;
          case "Tomorrow Onwards":
            operator = "From";
            displayValue = "Tomorrow onwards";
            break;
          case "Yesterday":
            operator = "Is";
            displayValue = "Yesterday";
            break;
          case "Till Yesterday":
            operator = "Up to";
            displayValue = "Yesterday";
            break;
          case "Last Month":
            operator = "In";
            displayValue = "Last Month";
            break;
          case "This Month":
            operator = "In";
            displayValue = "This Month";
            break;
          case "Next Month":
            operator = "In";
            displayValue = "Next Month";
            break;
          case "Last Week":
            operator = "In";
            displayValue = "Last Week";
            break;
          case "This Week":
            operator = "In";
            displayValue = "This Week";
            break;
          case "Next Week":
            operator = "In";
            displayValue = "Next Week";
            break;
          default:
            operator = "Is";
            displayValue = "Applied";
            break;
        }
      } else if ("values" in value) {
        // Dropdown filter handling
        const dropdownFilter = value as DropdownFilter;
        switch (dropdownFilter.type) {
          case "EQUALS":
            operator = "Equals";
            break;
          case "NOTEQUALS":
            operator = "Not equals";
            break;
          case "IS_ANY_OF":
            operator = "Is any of";
            break;
          case "IS_NOT_ANY_OF":
            operator = "Is not any of";
            break;
          default:
            operator = "EQUALS";
        }
        displayValue = dropdownFilter.values.join(", ");
      }
    } else if (typeof value === "string") {
      operator = "Is";
      displayValue = value;
    }

    return { filterLabel, displayValue, operator };
  };

  const handleClone = useCallback(
    (groupId: string) => {
      dispatch(cloneFilterGroup(groupId));
    },
    [dispatch]
  );

  const handleDelete = useCallback(
    (groupId: string) => {
      dispatch(removeFilterGroup(groupId));
      const remainingGroups = appliedFilterGroups.filter(
        (group) => group.id !== groupId
      );
      if (remainingGroups.length === 0) {
        dispatch(clearFilterSearchResults());
        setInternalActiveFilters({});
        setCurrentEditingGroupId(null);
      }
    },
    [dispatch, appliedFilterGroups]
  );

  const removeFilter = useCallback(
    (groupId: string, filterKey: string) => {
      dispatch(removeFilterFromGroup({ groupId, filterKey }));
    },
    [dispatch]
  );
  const handleDropdownFilterChange = useCallback(
    (filter: DropdownFilter | null) => {
      if (currentFilterKey) {
        setInternalActiveFilters((prev) => {
          const newFilters = { ...prev };
          if (filter) {
            newFilters[currentFilterKey] = filter;
          } else {
            delete newFilters[currentFilterKey];
          }
          return newFilters;
        });
      }
    },
    [currentFilterKey]
  );

  const sheetModalProps = useSheetModalProps({
    view,
    handleCreateFromInitialView,
    handleSaveFromFilterList,
    handleSaveFromDateFilter,
    handleSaveFromDropdownFilter,
    isSearchLoading,
    appliedFilterGroups,
    activeFilterCount,
    currentFilterKey,
    internalActiveFilters,
  });

  return (
    <>
      <SheetModal
        title="Filters"
        isOpen={isOpen}
        onClose={onClose}
        {...sheetModalProps}
      >
        <div className="p-6 overflow-y-auto h-full">
          {view === FilterView.Initial && (
            <>
              <div className="flex justify-between items-center mb-0">
                <Paragraph>Advanced filters ({totalFiltersCount})</Paragraph>

                {appliedFilterGroups.length > 0 && (
                  <button
                    onClick={handleClearAllFilters}
                    className="text-red-600 text-sm font-normal hover:text-red-800 hover:underline"
                  >
                    Clear all
                  </button>
                )}
              </div>

              {/* Applied Filter Groups */}
              {appliedFilterGroups.length > 0 && (
                <div className="pt-3 px-3 space-y-4">
                  {appliedFilterGroups.map((group, groupIndex) => (
                    <div key={group.id} className="space-y-3">
                      {/* Show OR operator between groups */}
                      {groupIndex > 0 && (
                        <div className="text-left">
                          <span className="bg-gray-100 px-3 py-1 rounded text-sm font-medium text-gray-600">
                            OR
                          </span>
                        </div>
                      )}

                      {/* Group Actions */}
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => handleClone(group.id)}
                          className="text-blue-600 text-sm font-normal hover:text-blue-800"
                        >
                          Clone
                        </button>
                        <button
                          onClick={() => handleDelete(group.id)}
                          className="text-blue-600 text-sm font-normal hover:text-blue-800"
                        >
                          Delete
                        </button>
                      </div>

                      {/* Filter Group Container */}
                      <div className="border rounded-md p-4 space-y-3">
                        {/* Individual Filters in Group */}
                        {Object.entries(group.filters).map(
                          ([key, value], filterIndex) => {
                            const { filterLabel, displayValue, operator } =
                              formatFilterDisplay(key, value);

                            return (
                              <div
                                key={key}
                                className="space-y-2 border-b pb-3"
                              >
                                {/* Show "And" operator for filters after the first one within group */}
                                {filterIndex > 0 && (
                                  <div className="text-sm text-gray-600 font-medium border-b pb-4">
                                    And
                                  </div>
                                )}

                                {/* Filter Card */}
                                <div className="bg-white p-1 flex items-center justify-between">
                                  <div className="flex items-center gap-5">
                                    <span className="text-blue-600 text-sm font-normal">
                                      {filterLabel}
                                    </span>
                                    <span className="text-gray-600 text-sm">
                                      {operator}
                                    </span>
                                    <span className="text-gray-900 text-sm font-normal">
                                      {displayValue}
                                    </span>
                                  </div>
                                  <button
                                    onClick={() => removeFilter(group.id, key)}
                                    className="text-gray-400 hover:text-gray-600"
                                  >
                                    <X className="w-4 h-4" />
                                  </button>
                                </div>
                              </div>
                            );
                          }
                        )}

                        {/* Add Filter Buttons for this group */}
                        <div className="flex gap-2 pt-2">
                          <button
                            onClick={() => {
                              setCurrentEditingGroupId(group.id);

                              // ✅ Normalize all date filters to strings (safe conversion)
                              const normalized: ActiveFilters = {};

                              Object.entries(group.filters).forEach(
                                ([key, value]) => {
                                  if (
                                    value &&
                                    typeof value === "object" &&
                                    "startDate" in value
                                  ) {
                                    normalized[key] = {
                                      ...value,
                                      startDate: value.startDate
                                        ? new Date(
                                            value.startDate
                                          ).toISOString()
                                        : undefined,
                                      endDate: value.endDate
                                        ? new Date(value.endDate).toISOString()
                                        : undefined,
                                    };
                                  } else {
                                    normalized[key] = value;
                                  }
                                }
                              );

                              setInternalActiveFilters(normalized);
                              setView(FilterView.AddFilterList);
                            }}
                            className="bg-blue-100 text-blue-600 px-4 py-2 rounded text-md font-light hover:bg-blue-200"
                          >
                            +AND
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}

                  {/* OR Button - Creates new filter group */}
                  <div className="text-left">
                    <button
                      onClick={handleOrClick}
                      className="bg-gray-100 text-blue-600 px-4 py-2 rounded text-md font-light hover:bg-gray-200"
                    >
                      +OR
                    </button>
                  </div>
                </div>
              )}

              {appliedFilterGroups.length === 0 && (
                <div className="text-left mt-0 space-y-4">
                  <SmallText variant="muted">
                    This view has no filters added.
                  </SmallText>

                  <Button onClick={() => setView(FilterView.AddFilterList)}>
                    <Plus className="w-4 h-4" />
                    Add filter
                  </Button>
                </div>
              )}
            </>
          )}

          {view === FilterView.AddFilterList && (
            <div>
              <Paragraph className="mb-2">Table Properties</Paragraph>
              <SearchBar
                value={searchTerm}
                onChange={handleChange}
                onClear={handleClearSearch}
                placeholder="Search fields from the pool..."
                className="mb-2"
              />
              <div className="max-h-full overflow-y-auto">
                {isLoadingFilterMetadata ? (
                  <div className="p-4 text-center text-gray-500">
                    Loading filter properties...
                  </div>
                ) : filteredProperties.length > 0 ? (
                  filteredProperties.map((prop: any) => (
                    <div
                      key={prop.key}
                      className="hover:text-primary pb-4 mt-2 cursor-pointer"
                      onClick={() => handleFilterSelection(prop.key, prop.type)}
                    >
                      <SmallText className="hover:text-primary">
                        {prop.name}
                      </SmallText>
                    </div>
                  ))
                ) : (
                  <div className="p-4 text-center text-gray-500">
                    No properties match your search.
                  </div>
                )}
              </div>
            </div>
          )}
          {view === FilterView.DateFilter && (
            <DateFilterView
              onBack={handleBackToFilterList}
              onFilterChange={handleDateFilterChange}
              currentFilter={
                currentFilterKey
                  ? (internalActiveFilters[currentFilterKey] as DateFilter)
                  : undefined
              }
              filterTitle={
                currentFilterKey === "createdAt" ? "Created at" : "Updated at"
              }
            />
          )}
          {view === FilterView.DropdownFilter && currentFilterKey && (
            <DropdownFilterView
              onBack={handleBackToFilterList}
              options={getDropdownOptions(currentFilterKey)}
              onFilterChange={handleDropdownFilterChange}
              currentFilter={
                internalActiveFilters[currentFilterKey] as
                  | DropdownFilter
                  | undefined
              }
              filterTitle={(() => {
                switch (currentFilterKey) {
                  case "status":
                    return "Status";
                  case "submittor":
                    return "Submittor";
                  case "approver":
                    return "Approver";
                  default:
                    return "Filter";
                }
              })()}
            />
          )}
        </div>
      </SheetModal>
    </>
  );
};

export default RequestFilter;
