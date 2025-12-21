import { useCallback, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  addFilterGroup,
  updateFilterGroup,
  clearAppliedFilters,
  clearFilterSearchResults,
  setFilterSearchResults,
  useSearchWithFiltersMutation,
} from "@/store/case-management/filters/filtersSlice";
import { RootState } from "@/store/store";
import { useFilterMetadata } from "./useFilterMetadata";
import { buildApiPayload } from "../utils/filterTransformers";
import { FilterView } from "../FilterView";
import { ActiveFilters } from "../types/advance-filter.types";

export function useFilterController(onClose: () => void) {
  const dispatch = useDispatch();
  const appliedFilterGroups = useSelector(
    (s: RootState) => s.filters.appliedFilterGroups
  );

  const [searchWithFilters, { isLoading: isSearchLoading }] =
    useSearchWithFiltersMutation();

  const [view, setView] = useState(FilterView.Initial);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentFilterKey, setCurrentFilterKey] = useState<string | null>(null);
  const [currentEditingGroupId, setCurrentEditingGroupId] = useState<
    string | null
  >(null);
  const [internalActiveFilters, setInternalActiveFilters] =
    useState<ActiveFilters>({});

  const { metadata, getDropdownOptions, transformFieldNameToKey } =
    useFilterMetadata();

  const totalFiltersCount = useMemo(
    () =>
      appliedFilterGroups.reduce(
        (t, g) => t + Object.keys(g.filters).length,
        0
      ),
    [appliedFilterGroups]
  );

  const filteredProperties = useMemo(() => {
    const props: any[] = [];

    metadata.forEach((m) => {
      if (m.entity_levels) {
        m.entity_levels.forEach((lvl) => {
          if (lvl.is_active) {
            props.push({
              name: lvl.name,
              key: lvl.name,
              type: "ENTITY_LEVEL",
              levelId: lvl.id,
            });
          }
        });
      } else {
        const key = transformFieldNameToKey(m.name);
        props.push({
          name: m.name,
          key,
          type: m.type,
        });
      }
    });

    return props.filter((p) =>
      p.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [metadata, searchTerm, transformFieldNameToKey]);

  const handleFilterSelection = useCallback((key: string, type?: string) => {
    setCurrentFilterKey(key);

    if (key === "createdAt" || key === "updatedAt") {
      setView(FilterView.DateFilter);
    } else if (type === "TEXT") {
      setView(FilterView.TextInputFilter);
    } else {
      setView(FilterView.DropdownFilter);
    }
  }, []);

  const saveGroup = useCallback(() => {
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

  const clearAll = useCallback(() => {
    dispatch(clearAppliedFilters());
    dispatch(clearFilterSearchResults());
    setInternalActiveFilters({});
    setCurrentEditingGroupId(null);
  }, [dispatch]);

  const applySearch = useCallback(async () => {
    const payload = buildApiPayload(
      appliedFilterGroups,
      metadata,
      getDropdownOptions
    );

    const result = await searchWithFilters(payload).unwrap();

    dispatch(
      setFilterSearchResults({
        data: result.data ?? [],
        pagination: result.pagination,
        totalRecords: result.pagination.totalRecords,
        totalPages: result.pagination.totalPages,
      })
    );

    onClose();
  }, [
    appliedFilterGroups,
    metadata,
    getDropdownOptions,
    dispatch,
    searchWithFilters,
    onClose,
  ]);

  return {
    view,
    setView,
    searchTerm,
    setSearchTerm,
    currentFilterKey,
    setCurrentFilterKey,
    internalActiveFilters,
    setInternalActiveFilters,
    currentEditingGroupId,
    setCurrentEditingGroupId,
    filteredProperties,
    totalFiltersCount,
    appliedFilterGroups,
    isSearchLoading,
    handleFilterSelection,
    saveGroup,
    clearAll,
    applySearch,
    getDropdownOptions,
  };
}
