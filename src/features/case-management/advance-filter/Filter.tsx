import { Button } from "@/components/ui/button";
import SheetModal from "@/components/ui/custom/sheet-modal";
import { AppDispatch, RootState } from "@/store/store";
import { Plus, X } from "lucide-react";
import React, { useMemo, useState, useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  useGetFilterMetadataQuery,
  useSearchWithFiltersMutation,
  addFilterGroup,
  updateFilterGroup,
  removeFilterGroup,
  cloneFilterGroup,
  removeFilterFromGroup,
  setFilterSearchResults,
  clearAppliedFilters,
  clearFilterSearchResults,
} from "@/store/case-management/filters/filtersSlice";
import DateFilterView from "./filter-view-old/DateFilterView";
import DropdownFilterView from "./filter-view-old/DropdownFilterView";
import TextInputFilterView from "./filter-view-old/TextInputFilterView";
import {
  ActiveFilters,
  DateFilter,
  DropdownFilter,
  TextInputFilter,
  DropdownOption,
} from "./types";
import { format } from "date-fns";
import { FilterView } from "./FilterView";
import { useSheetModalProps } from "./useSheetModalProps";
import { Paragraph, SmallText } from "@/components/ui/custom/typography";
import { SearchBar } from "@/components/ui/custom/search-bar";
import { handleError } from "@/utils/shared.utils";
// import { useGetAllProductTypesQuery } from "@/store/workspace_settings/customisation/productTypesSlice";

interface FilterProps {
  isOpen: boolean;
  onClose: () => void;
}

const Filter: React.FC<FilterProps> = ({ isOpen, onClose }) => {
  const [view, setView] = useState(FilterView.Initial);
  const dispatch = useDispatch<AppDispatch>();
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
    (state: RootState) => state.filters
  );
  const [searchWithFilters, { isLoading: isSearchLoading }] =
    useSearchWithFiltersMutation();

  // const { data: productTypesResponse } = useGetAllProductTypesQuery();
  // const productTypes = productTypesResponse?.data ?? [];

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(event.target.value);
  };

  const handleClearSearch = () => {
    setSearchTerm("");
  };

  // Get dropdown options based on filter key
  //  const getDropdownOptions = useCallback((filterKey: string): DropdownOption[] => {
  //   return [...(DROPDOWN_FILTER_DATA[filterKey as keyof typeof DROPDOWN_FILTER_DATA] || [])];
  // }, []);

  const getDropdownOptions = useCallback(
    (filterKey: string): DropdownOption[] => {
      if (!filterMetadataResponse?.data) return [];

      const metadata = filterMetadataResponse.data.find((item) => {
        // Check for entity levels
        if (item.entity_levels) {
          const level = item.entity_levels.find(
            (level) => level.name === filterKey
          );
          if (level) {
            return true;
          }
        }
        // Check for regular fields
        const transformedKey = transformFieldNameToKey(item.name);
        return transformedKey === filterKey;
      });

      if (metadata?.entity_levels) {
        // Handle entity levels
        const level = metadata.entity_levels.find(
          (level) => level.name === filterKey
        );
        if (level?.values) {
          return level.values.map((option: any) => ({
            id: option.id,
            name: option.name,
          }));
        }
      } else if (metadata?.values) {
        // Handle regular dropdown values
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
      case "case_id":
        return "caseId";
      case "reference_id":
        return "referenceId";
      case "product_type_id":
        return "productType";
      case "incident_categorization_id":
        return "incidentCategorization";
      case "group":
        return "department";
      case "user":
        return "user";
      case "case_status":
        return "caseStatus";
      default:
        return fieldName;
    }
  };

  const getOptionDisplayName = (option: any, metadata: any): string => {
    if (metadata.reference === "user") {
      const fullName = [option.first_name, option.middle_name, option.last_name]
        .filter(Boolean)
        .join(" ");
      return fullName || option.name;
    }
    return option.name;
  };

  const handleFilterSelection = useCallback(
    (filterKey: string, levelId?: string, filterType?: string) => {
      setCurrentFilterKey(filterKey);

      if (filterKey === "createdAt" || filterKey === "updatedAt") {
        setView(FilterView.DateFilter);
      } else if (filterType === "TEXT") {
        setView(FilterView.TextInputFilter);
      } else if (
        filterType === "DROPDOWN SINGLE" ||
        filterType === "ENTITY_LEVEL"
      ) {
        if (levelId) {
          setView(FilterView.DropdownFilter);
        } else {
          setView(FilterView.DropdownFilter);
        }
      }
    },
    []
  );

  // const handleFilterSelection = useCallback((filterKey: string) => {
  //   setCurrentFilterKey(filterKey);
  //   if (filterKey === "createdAt" || filterKey === "updatedAt") {
  //     setView(FilterView.DateFilter);
  //   } else if (filterKey === "productType" || filterKey === "department" || filterKey === "fraudNature") {
  //     setView(FilterView.DropdownFilter);
  //   } else if (filterKey === "caseId") {
  //     setView(FilterView.TextInputFilter);
  //   }
  // }, []);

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

  const handleTextInputFilterChange = useCallback(
    (filter: TextInputFilter | null) => {
      if (currentFilterKey === "caseId") {
        setInternalActiveFilters((prev) => {
          const newFilters = { ...prev };
          if (filter) {
            newFilters.caseId = filter;
          } else {
            delete newFilters.caseId;
          }
          return newFilters;
        });
      }
    },
    [currentFilterKey]
  );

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

  const totalFiltersCount = useMemo(() => {
    return appliedFilterGroups.reduce(
      (total, group) => total + Object.keys(group.filters).length,
      0
    );
  }, [appliedFilterGroups]);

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

  const handleClearAllFilters = useCallback(() => {
    dispatch(clearAppliedFilters());
    dispatch(clearFilterSearchResults());
    setInternalActiveFilters({});
    setCurrentEditingGroupId(null);
  }, [dispatch]);

  const activeFilterCount = useMemo(
    () => Object.keys(internalActiveFilters).length,
    [internalActiveFilters]
  );

  const filteredProperties = useMemo(() => {
    if (!filterMetadataResponse?.data) return [];

    const dynamicProperties: any[] = [];

    filterMetadataResponse.data.forEach((metadata) => {
      if (metadata.entity_levels) {
        // Handle entity levels
        metadata.entity_levels.forEach((level) => {
          if (level.is_active) {
            dynamicProperties.push({
              name: level.name,
              key: level.name,
              type: "ENTITY_LEVEL",
              level_hierarchy: level.level_hierarchy,
              levelId: level.id,
            });
          }
        });
      } else {
        // Handle other filter types
        let displayName = metadata.name;
        let filterKey = metadata.name;

        // Transform field names to user-friendly names
        switch (metadata.name) {
          case "created_at":
            displayName = "Created At";
            filterKey = "createdAt";
            break;
          case "updated_at":
            displayName = "Updated At";
            filterKey = "updatedAt";
            break;
          case "case_id":
            displayName = "Case ID";
            filterKey = "caseId";
            break;
          case "reference_id":
            displayName = "Reference ID";
            filterKey = "referenceId";
            break;
          case "product_type_id":
            displayName = "Product Type";
            filterKey = "productType";
            break;
          case "incident_categorization_id":
            displayName = "Incident Categorization";
            filterKey = "incidentCategorization";
            break;
          case "group":
            displayName = "Department";
            filterKey = "department";
            break;
          case "user":
            displayName = "User";
            filterKey = "user";
            break;
          case "case_status":
            displayName = "Case Stage";
            filterKey = "caseStatus";
            break;
          default:
            displayName =
              metadata.name.charAt(0).toUpperCase() + metadata.name.slice(1);
            break;
        }

        dynamicProperties.push({
          name: displayName,
          key: filterKey,
          type: metadata.type,
          metadata: metadata,
        });
      }
    });

    // Filter based on search term
    return dynamicProperties.filter((prop) =>
      prop.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [filterMetadataResponse, searchTerm]);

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
      } else if ("value" in value) {
        // Text input filter handling
        const textFilter = value as TextInputFilter;
        switch (textFilter.type) {
          case "EQUALS":
            operator = "Equals";
            break;
          case "NOTEQUALS":
            operator = "Not equals";
            break;
          case "CONTAINS":
            operator = "Contains";
            break;
          case "NOT_CONTAINS":
            operator = "Not contains";
            break;
          default:
            operator = "Is";
        }
        displayValue = textFilter.value;
      }
    } else if (typeof value === "string") {
      operator = "Is";
      displayValue = value;
    }

    return { filterLabel, displayValue, operator };
  };

  const handleCreateFromInitialView = useCallback(async () => {
    // This should only be called from FilterView.Initial
    const transformedFilterGroups = appliedFilterGroups.map((group) => ({
      filters: Object.entries(group.filters).map(([key, value]) => {
        // Get the api_key from filter metadata and determine if it's entity level
        let column = key;
        let filter_type = "CASE"; // Default to CASE

        if (filterMetadataResponse?.data) {
          const metadata = filterMetadataResponse.data.find((item) => {
            // Check for entity levels
            if (item.entity_levels) {
              const level = item.entity_levels.find(
                (level) => level.name === key
              );
              if (level) {
                return true;
              }
            }
            // Check for regular fields
            const transformedKey = transformFieldNameToKey(item.name);
            return transformedKey === key;
          });

          if (metadata?.entity_levels) {
            // Find the specific level that matches the key
            const level = metadata.entity_levels.find(
              (level) => level.name === key
            );
            if (level) {
              filter_type = "ENTITY_HIERARCHY";
              column = level.level_hierarchy.toString();
            }
          } else if (metadata?.api_key) {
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
              dateFilter.startDate?.toISOString(),
              dateFilter.endDate?.toISOString(),
            ].filter(Boolean) as string[];
          } else {
            transformedValue = [dateFilter.startDate?.toISOString()].filter(
              Boolean
            ) as string[];
          }
        } else if ("values" in value) {
          const dropdownFilter = value as DropdownFilter;
          const selectedOptions = getDropdownOptions(key).filter((opt) =>
            dropdownFilter.values.includes(opt.name)
          );
          transformedValue = selectedOptions.map((opt) => opt.id);
        } else if ("value" in value) {
          const textFilter = value as TextInputFilter;
          transformedValue = [textFilter.value];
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
      handleError(error);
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

    setInternalActiveFilters({});
    setCurrentEditingGroupId(null);
    setView(FilterView.Initial);
  }, [currentEditingGroupId, internalActiveFilters, dispatch]);

  const handleSaveFromDateFilter = useCallback(() => {
    // Just go back to filter list, the filter change is already handled
    setView(FilterView.AddFilterList);
  }, []);

  const handleSaveFromDropdownFilter = useCallback(() => {
    // Just go back to filter list, the filter change is already handled
    setView(FilterView.AddFilterList);
  }, []);

  const handleSaveFromTextInputFilter = useCallback(() => {
    // Just go back to filter list, the filter change is already handled
    setView(FilterView.AddFilterList);
  }, []);

  const sheetModalProps = useSheetModalProps({
    view,
    handleCreateFromInitialView,
    handleSaveFromFilterList,
    handleSaveFromDateFilter,
    handleSaveFromDropdownFilter,
    handleSaveFromTextInputFilter,
    isSearchLoading,
    appliedFilterGroups,
    activeFilterCount,
    currentFilterKey,
    internalActiveFilters,
  });

  return (
    isOpen && (
      <div>
        <SheetModal
          title="All filters"
          isOpen={isOpen}
          onClose={onClose}
          {...sheetModalProps}
        >
          <div className="p-6 h-full overflow-y-auto">
            {view === FilterView.Initial && (
              <div className="space-y-4">
                {/* Header */}
                <div className="flex justify-between items-center mb-0">
                  <Paragraph>Advanced filters ({totalFiltersCount})</Paragraph>
                  {appliedFilterGroups.length > 0 && (
                    <button
                      onClick={handleClearAllFilters}
                      className="text-red text-sm font-normal hover:text-red-800 hover:underline"
                    >
                      Clear all
                    </button>
                  )}
                </div>

                {/* Applied Filter Groups */}
                {appliedFilterGroups.length > 0 && (
                  <div className="pt-3 space-y-4">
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
                                      <span className="text-primary text-sm font-normal">
                                        {filterLabel}
                                      </span>
                                      <span className="text-muted text-sm">
                                        {operator}
                                      </span>
                                      <span className="text-sm font-normal">
                                        {displayValue}
                                      </span>
                                    </div>
                                    <button
                                      onClick={() =>
                                        removeFilter(group.id, key)
                                      }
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
                          <div className="flex gap-2 pt-2 justify-between">
                            <Button
                              onClick={() => {
                                setCurrentEditingGroupId(group.id);
                                setInternalActiveFilters(group.filters);
                                setView(FilterView.AddFilterList);
                              }}
                            >
                              + AND
                            </Button>
                            {/* Group Actions */}
                            <div className="flex justify-end gap-2">
                              <button
                                onClick={() => handleClone(group.id)}
                                className="text-muted text-sm font-normal"
                              >
                                Clone
                              </button>
                              <button
                                onClick={() => handleDelete(group.id)}
                                className="text-red text-sm font-normal"
                              >
                                Delete
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}

                    {/* OR Button - Creates new filter group */}
                    <div className="text-left mx-4">
                      <Button variant="outline" onClick={handleOrClick}>
                        + OR
                      </Button>
                    </div>
                  </div>
                )}

                {/* No Filters State */}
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
              </div>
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
                        onClick={() =>
                          handleFilterSelection(
                            prop.key,
                            prop.levelId,
                            prop.type
                          )
                        }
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
                  // Try to match current key with any entity level from metadata
                  const metaEntity = filterMetadataResponse?.data?.find(
                    (item) =>
                      item.entity_levels?.some(
                        (level) => level.name === currentFilterKey
                      )
                  );

                  if (metaEntity?.entity_levels) {
                    const level = metaEntity.entity_levels.find(
                      (lvl) => lvl.name === currentFilterKey
                    );
                    if (level?.name) return level.name;
                  }

                  switch (currentFilterKey) {
                    case "productType":
                      return "Product Type";
                    case "department":
                      return "Department";
                    case "fraudNature":
                      return "Incident Categorisation";
                    default:
                      return "Filter";
                  }
                })()}
              />
            )}

            {view === FilterView.TextInputFilter && (
              <TextInputFilterView
                onBack={handleBackToFilterList}
                onFilterChange={handleTextInputFilterChange}
                currentFilter={
                  internalActiveFilters.caseId as TextInputFilter | undefined
                }
                filterTitle="Case ID"
              />
            )}
          </div>
        </SheetModal>
      </div>
    )
  );
};

export default Filter;
