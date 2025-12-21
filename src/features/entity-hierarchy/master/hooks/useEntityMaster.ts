import { useState, useCallback, useMemo, useEffect } from "react";
import { useDebounce } from "use-debounce";
import { PaginationState } from "@tanstack/react-table";
import { handleError } from "@/utils/shared.utils";
import {
  Entity,
  EntityLevel,
} from "@/features/entity-hierarchy/types/entity-hierarchy.types";
import { useGetEntityLevelsQuery } from "@/store/workspace_settings/automation/entity-hierarchy/entityLevelApiSlice";
import {
  useCreateEntityMutation,
  useGetEntityTableDataQuery,
  useUpdateEntityMutation,
  useToggleEntityStatusMutation,
} from "@/store/workspace_settings/automation/entity-hierarchy/entityMasterApiSlice";
import {
  EntityFormState,
  ToggleState,
} from "../../types/entity-hierarchy.types";
import { usePermissions } from "@/routes/context/PermissionContext";
import { actionPermissions } from "@/routes/constants/permissionRouteMapping";
import { toastApi } from "@/components/toast/ToastProvider";

const EMPTY_ENTITY_FORM: EntityFormState = {
  isOpen: false,
  isEditMode: false,
  entityName: "",
  selectedEntityId: null,
  targetLevel: "",
};

export const useEntityMaster = () => {
  const { hasPermission } = usePermissions();
  const [formState, setFormState] =
    useState<EntityFormState>(EMPTY_ENTITY_FORM);
  const [toggleState, setToggleState] = useState<ToggleState>({
    isOpen: false,
    entity: null,
  });
  const [pagination, setPagination] = useState<Record<string, PaginationState>>(
    {}
  );
  const [search, setSearch] = useState<Record<string, string>>({});
  const [debouncedSearch] = useDebounce(search, 500);

  const canWrite = hasPermission(actionPermissions.MANAGE_ENTITY_HIERARCHY);

  const { data: levelsResponse, isLoading: isLoadingLevels } =
    useGetEntityLevelsQuery();

  const activeLevels = useMemo(() => {
    return (
      levelsResponse?.data?.filter(
        (level): level is EntityLevel =>
          level.is_active && level.level_hierarchy !== null && Boolean(level.id)
      ) || []
    );
  }, [levelsResponse]);

  useEffect(() => {
    if (activeLevels.length > 0 && Object.keys(pagination).length === 0) {
      const initialPagination: Record<string, PaginationState> = {};
      activeLevels.forEach((level) => {
        initialPagination[level.level_hierarchy] = {
          pageIndex: 0,
          pageSize: 10,
        };
      });
      setPagination(initialPagination);
    }
  }, [activeLevels, pagination]);

  const useQueryForLevel = (level: number) => {
    const levelStr = String(level);
    return useGetEntityTableDataQuery(
      {
        id: levelStr,
        page: (pagination[levelStr]?.pageIndex ?? 0) + 1,
        limit: pagination[levelStr]?.pageSize ?? 10,
        search: debouncedSearch[levelStr] || undefined,
      },
      {
        skip:
          !levelsResponse?.data?.some(
            (l) => l.is_active && l.level_hierarchy === level
          ) || !pagination[levelStr],
      }
    );
  };

  const query1 = useQueryForLevel(1);
  const query2 = useQueryForLevel(2);
  const query3 = useQueryForLevel(3);
  const query4 = useQueryForLevel(4);
  const query5 = useQueryForLevel(5);
  const query6 = useQueryForLevel(6);

  const entityQueries = useMemo(
    () => ({
      1: query1,
      2: query2,
      3: query3,
      4: query4,
      5: query5,
      6: query6,
    }),
    [query1, query2, query3, query4, query5, query6]
  );

  const [createEntity, { isLoading: isCreatingEntity }] =
    useCreateEntityMutation();
  const [updateEntity, { isLoading: isUpdatingEntity }] =
    useUpdateEntityMutation();
  const [toggleEntityStatus, { isLoading: isTogglingStatus }] =
    useToggleEntityStatusMutation();

  const refetchEntityData = useCallback(
    async (levelHierarchy: number) => {
      const query = entityQueries[levelHierarchy as keyof typeof entityQueries];
      if (query) {
        await query.refetch();
      }
    },
    [entityQueries]
  );

  const entityData = useMemo(() => {
    const result: Record<
      number,
      { data: Entity[]; paginationInfo: any; isLoading: boolean }
    > = {};
    activeLevels.forEach((level) => {
      const levelHierarchy = level.level_hierarchy;
      const query = entityQueries[levelHierarchy as keyof typeof entityQueries];
      result[levelHierarchy] = {
        data: (query?.data?.data as Entity[]) || [],
        paginationInfo: query?.data?.pagination || null,
        isLoading: query?.isLoading || query?.isFetching,
      };
    });
    return result;
  }, [activeLevels, entityQueries]);

  const resetFormState = useCallback(() => {
    setFormState(EMPTY_ENTITY_FORM);
  }, []);

  const validateEntityForm = useCallback((): boolean => {
    const trimmedName = formState.entityName.trim();
    const levelId = parseInt(formState.targetLevel.split("-")[1], 10);
    if (!trimmedName) {
      toastApi.error("Entity name is required.");
      return false;
    }
    if (!formState.isEditMode && isNaN(levelId)) {
      toastApi.error("Invalid level selection.");
      return false;
    }
    return true;
  }, [formState]);

  const handleSaveEntity = useCallback(async () => {
    if (!validateEntityForm()) return;
    if (!canWrite) {
      return toastApi.error(
        "You do not have permission to perform this action."
      );
    }
    const trimmedName = formState.entityName.trim();
    const levelHierarchy = parseInt(formState.targetLevel.split("-")[1], 10);
    try {
      if (formState.isEditMode && formState.selectedEntityId) {
        const response = await updateEntity({
          id: formState.selectedEntityId,
          data: { name: trimmedName },
        }).unwrap();
        toastApi.success(response?.message || `Entity updated successfully.`);
      } else {
        const response = await createEntity({
          name: trimmedName,
          level_hierarchy_id: levelHierarchy,
        }).unwrap();
        toastApi.success(response?.message || `Entity created successfully.`);
      }
      resetFormState();
      await refetchEntityData(levelHierarchy);
    } catch (error) {
      handleError(error);
    }
  }, [
    formState,
    validateEntityForm,
    updateEntity,
    createEntity,
    resetFormState,
    refetchEntityData,
    canWrite,
  ]);

  const handleToggleConfirm = useCallback(async () => {
    const { entity } = toggleState;
    if (!entity?.id) return;
    if (!canWrite) {
      return toastApi.error(
        "You do not have permission to perform this action."
      );
    }
    try {
      await toggleEntityStatus({ ids: [entity.id] }).unwrap();
      toastApi.success(`Entity "${entity.name}" status updated successfully.`);
      setToggleState({ isOpen: false, entity: null });
      await refetchEntityData(entity.level_hierarchy);
    } catch (error) {
      handleError(error);
    }
  }, [toggleState, toggleEntityStatus, refetchEntityData, canWrite]);

  return {
    formState,
    toggleState,
    activeLevels,
    entityData,
    isLoadingLevels,
    isCreatingEntity,
    isUpdatingEntity,
    isTogglingStatus,
    pagination,
    search,
    setFormState,
    setToggleState,
    resetFormState,
    handleSaveEntity,
    handleToggleConfirm,
    refetchEntityData,
    setPagination,
    setSearch,
  };
};
