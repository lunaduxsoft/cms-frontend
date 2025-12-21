import { useCallback } from 'react';
import { FilterView } from './FilterView';

interface SheetModalProps {
  saveText: string;
  onSave: (() => void) | undefined;
  isSaving: boolean;
  isNextDisabled: boolean;
}

interface UseSheetModalPropsParams {
  view: FilterView;
  handleCreateFromInitialView: () => void;
  handleSaveFromFilterList: () => void;
  handleSaveFromDateFilter: () => void;
  handleSaveFromDropdownFilter: () => void;
  handleSaveFromTextInputFilter: () => void;
  handleClearAllFilters?: () => void;
  isSearchLoading: boolean;
  appliedFilterGroups: any[];
  activeFilterCount: number;
  currentFilterKey: string | null;
  internalActiveFilters: Record<string, any>;
}

export const useSheetModalProps = ({
  view,
  handleCreateFromInitialView,
  handleSaveFromFilterList,
  handleSaveFromDateFilter,
  handleSaveFromDropdownFilter,
  handleSaveFromTextInputFilter,
  appliedFilterGroups,
  activeFilterCount,
  currentFilterKey,
  internalActiveFilters,
  isSearchLoading,
}: UseSheetModalPropsParams): SheetModalProps => {
  return useCallback(() => {
    switch (view) {
      case FilterView.Initial:
        return {
          saveText: "Create",
          onSave: handleCreateFromInitialView,
          isSaving: isSearchLoading,
          isNextDisabled: appliedFilterGroups.length === 0
        };
      
      case FilterView.AddFilterList:
        return {
          saveText: "Apply",
          onSave: handleSaveFromFilterList,
          isSaving: false,
          isNextDisabled: activeFilterCount === 0
        };
      
      case FilterView.DateFilter:
        return {
          saveText: "Apply",
          onSave: handleSaveFromDateFilter,
          isSaving: false,
          isNextDisabled: !currentFilterKey || !internalActiveFilters[currentFilterKey]
        };
      
      case FilterView.DropdownFilter:
        return {
          saveText: "Apply",
          onSave: handleSaveFromDropdownFilter,
          isSaving: false,
          isNextDisabled: !currentFilterKey || !internalActiveFilters[currentFilterKey]
        };
      
      case FilterView.TextInputFilter:
        return {
          saveText: "Apply",
          onSave: handleSaveFromTextInputFilter,
          isSaving: false,
          isNextDisabled: !currentFilterKey || !internalActiveFilters[currentFilterKey]
        };
      
      default:
        return {
          saveText: "Save",
          onSave: undefined,
          isSaving: false,
          isNextDisabled: false
        };
    }
  }, [
    view,
    handleCreateFromInitialView,
    handleSaveFromFilterList,
    handleSaveFromDateFilter,
    handleSaveFromDropdownFilter,
    handleSaveFromTextInputFilter,
    isSearchLoading,
    appliedFilterGroups.length,
    activeFilterCount,
    currentFilterKey,
    internalActiveFilters
  ])();
}; 