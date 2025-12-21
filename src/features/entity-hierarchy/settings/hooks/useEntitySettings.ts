import { useState, useEffect, useRef, useCallback } from "react";
import { handleError } from "@/utils/shared.utils";
import {
  useAddEntityLevelMutation,
  useGetEntityLevelsQuery,
} from "@/store/workspace_settings/automation/entity-hierarchy/entityLevelApiSlice";
import { LevelState } from "../../types/entity-hierarchy.types";
import { toastApi } from "@/components/toast/ToastProvider";

const LEVEL_COUNT = 6;

export const useEntitySettings = () => {
  const [addEntityLevel, { isLoading: isSaving }] = useAddEntityLevelMutation();
  const { data, isLoading, isError, error, refetch } =
    useGetEntityLevelsQuery();

  const [levels, setLevels] = useState<LevelState[]>(
    Array.from({ length: LEVEL_COUNT }, (_, i) => ({
      level_hierarchy: i + 1,
      name: "",
      is_active: false,
    }))
  );

  const originalLevelsRef = useRef<LevelState[] | null>(null);

  useEffect(() => {
    if (data?.data) {
      const newLevels = [...levels];
      data.data.forEach((item: any) => {
        const idx = item.level_hierarchy - 1;
        if (newLevels[idx]) {
          newLevels[idx] = {
            id: item.id,
            name: item.name,
            level_hierarchy: item.level_hierarchy,
            is_active: item.is_active,
          };
        }
      });
      setLevels(newLevels);
      originalLevelsRef.current = JSON.parse(JSON.stringify(newLevels));
    }
  }, [data]);

  const validateLevelActivation = useCallback(
    (index: number, isActivating: boolean): boolean => {
      if (isActivating) {
        if (index > 0) {
          for (let i = 0; i < index; i += 1) {
            if (!levels[i].is_active) {
              toastApi.warning(`Please activate Level ${i + 1} first.`);
              return false;
            }
            if (levels[i].name.trim() === "") {
              toastApi.warning(`Please name Level ${i + 1} first.`);
              return false;
            }
          }
        }
      } else {
        const isAnyLaterChecked = levels
          .slice(index + 1)
          .some((lvl) => lvl.is_active);
        if (isAnyLaterChecked) {
          toastApi.warning(
            `Cannot uncheck Level ${index + 1} while a later level is active.`
          );
          return false;
        }
      }
      return true;
    },
    [levels]
  );

  const handleCheckboxChange = useCallback(
    (index: number) => {
      const updated = [...levels];
      const currentLevel = updated[index];
      const isActivating = !currentLevel.is_active;

      if (!validateLevelActivation(index, isActivating)) {
        return;
      }

      if (!isActivating) {
        for (let i = index + 1; i < updated.length; i += 1) {
          updated[i].is_active = false;
          updated[i].name = "";
        }
      }

      updated[index].is_active = isActivating;
      setLevels(updated);
    },
    [levels, validateLevelActivation]
  );

  const handleNameChange = useCallback(
    (index: number, name: string) => {
      const updated = [...levels];
      updated[index].name = name;
      setLevels(updated);
    },
    [levels]
  );

  const hasChanges = useCallback(() => {
    if (!originalLevelsRef.current) {
      return false;
    }

    const getCurrentActiveLevels = () =>
      levels
        .filter((level) => level.is_active)
        .map(({ id, name, level_hierarchy, is_active }) => {
          return id
            ? { id, name, level_hierarchy, is_active }
            : { name, level_hierarchy, is_active };
        })
        .sort((a, b) => a.level_hierarchy - b.level_hierarchy);

    const getOriginalActiveLevels = () =>
      originalLevelsRef
        .current!.filter((level) => level.is_active)
        .map(({ id, name, level_hierarchy, is_active }) => {
          return id
            ? { id, name, level_hierarchy, is_active }
            : { name, level_hierarchy, is_active };
        })
        .sort((a, b) => a.level_hierarchy - b.level_hierarchy);

    return (
      JSON.stringify(getCurrentActiveLevels()) !==
      JSON.stringify(getOriginalActiveLevels())
    );
  }, [levels]);

  const validateBeforeSave = useCallback((): boolean => {
    if (!hasChanges()) {
      toastApi.info("No changes to save.");
      return false;
    }

    const activeLevels = levels.filter((level) => level.is_active);
    for (const level of activeLevels) {
      if (level.name.trim() === "") {
        toastApi.error(
          `Please provide a name for Level ${level.level_hierarchy}.`
        );
        return false;
      }
    }

    for (let i = 0; i < levels.length; i += 1) {
      if (levels[i].is_active) {
        if (i > 0 && !levels[i - 1].is_active) {
          toastApi.error(
            `Level ${
              i + 1
            } is active, but Level ${i} is not. Please ensure contiguous active levels.`
          );
          return false;
        }
      } else {
        const anyLaterActive = levels.slice(i + 1).some((lvl) => lvl.is_active);
        if (anyLaterActive) {
          toastApi.error(
            `Level ${
              i + 1
            } is inactive, but later levels are active. Please ensure contiguous active levels.`
          );
          return false;
        }
      }
    }

    return true;
  }, [levels, hasChanges]);

  const handleSave = useCallback(async () => {
    if (!validateBeforeSave()) {
      return;
    }

    const payload = levels
      .map(({ id, name, level_hierarchy, is_active }) => {
        return id
          ? { id, name, is_active }
          : { name, level_hierarchy, is_active };
      })
      .filter((item) => item.name !== "");

    try {
      await addEntityLevel(payload).unwrap();
      toastApi.success("Entity levels saved successfully!");
      originalLevelsRef.current = JSON.parse(JSON.stringify(levels));
      refetch();
    } catch (error) {
      handleError(error);
    }
  }, [levels, validateBeforeSave, addEntityLevel, refetch]);

  const getLevelDisabledState = useCallback(
    (index: number) => {
      const level = levels[index];
      return {
        checkboxDisabled:
          (!level.is_active && index > 0 && !levels[index - 1].is_active) ||
          (level.is_active &&
            levels.slice(index + 1).some((lvl) => lvl.is_active)) ||
          isSaving,
        inputDisabled: !level.is_active || isSaving,
      };
    },
    [levels, isSaving]
  );

  return {
    levels,
    isLoading,
    isError,
    error,
    isSaving,
    hasChanges: hasChanges(),
    getLevelDisabledState,
    handleCheckboxChange,
    handleNameChange,
    handleSave,
  };
};
