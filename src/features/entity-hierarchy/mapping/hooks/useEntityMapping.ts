import { useState, useMemo, useCallback } from "react";
import { handleError } from "@/utils/shared.utils";
import { getRequest, putRequest } from "@/utils/api-functions";
import { useGetEntityLevelsQuery } from "@/store/workspace_settings/automation/entity-hierarchy/entityLevelApiSlice";
import { useGetEntityQuery } from "@/store/workspace_settings/automation/entity-hierarchy/entityMasterApiSlice";
import { Entity, MappingState } from "../../types/entity-hierarchy.types";
import { toastApi } from "@/components/toast/ToastProvider";

const EMPTY_MAPPING_STATE: MappingState = {
  showModal: false,
  level: null,
  parentId: null,
  selectedEntities: [],
};

export const useEntityMapping = () => {
  const [selectedEntities, setSelectedEntities] = useState<Record<number, any>>(
    {}
  );
  const [isLoading, setIsLoading] = useState(false);
  const [childLoadingStates, setChildLoadingStates] = useState<
    Record<number, boolean>
  >({});
  const [mappedEntities, setMappedEntities] = useState<Record<string, any[]>>(
    {}
  );
  const [mappingState, setMappingState] =
    useState<MappingState>(EMPTY_MAPPING_STATE);

  const { data: levelsResponse, isLoading: isLoadingLevels } =
    useGetEntityLevelsQuery();

  const entityQueries = {
    1: useGetEntityQuery("1"),
    2: useGetEntityQuery("2"),
    3: useGetEntityQuery("3"),
    4: useGetEntityQuery("4"),
    5: useGetEntityQuery("5"),
    6: useGetEntityQuery("6"),
  };

  const availableLevels = useMemo(() => {
    if (!levelsResponse?.data) return [];
    return [...levelsResponse.data]
      .filter((level) => level.is_active)
      .sort((a, b) => a.level_hierarchy - b.level_hierarchy);
  }, [levelsResponse]);

  const areQueriesLoading = useMemo(() => {
    return availableLevels.some(
      (level) =>
        entityQueries[level.level_hierarchy as keyof typeof entityQueries]
          ?.isLoading
    );
  }, [availableLevels, entityQueries]);

  const getEntitiesForLevel = useCallback(
    (level: number) => {
      const levelQuery = entityQueries[level as keyof typeof entityQueries];
      if (!levelQuery?.data?.data) return [];
      return levelQuery.data.data.filter(
        (entity: any) => entity.is_active !== false
      );
    },

    [entityQueries]
  );

  const getEntitiesOptions = useCallback(
    (level: number, parentId?: string) => {
      const levelQuery = entityQueries[level as keyof typeof entityQueries];
      if (!levelQuery?.data?.data) return [];

      const mappedKey = parentId ? `${level - 1}-${parentId}-${level}` : null;
      const alreadyMappedEntities = mappedKey
        ? (mappedEntities[mappedKey] || []).map((e: any) => e.id)
        : [];

      return levelQuery.data.data
        .filter(
          (entity: Entity) =>
            entity.is_active !== false &&
            !alreadyMappedEntities.includes(entity.id)
        )
        .map((entity: { id: string; name: string }) => ({
          id: entity.id,
          name: entity.name,
        }));
    },
    [entityQueries, mappedEntities]
  );

  const getLevelName = useCallback(
    (levelNumber: number) => {
      const level = availableLevels.find(
        (l) => l.level_hierarchy === levelNumber
      );
      return level?.name || `Level ${levelNumber}`;
    },
    [availableLevels]
  );

  const getEntityName = useCallback(
    (level: number, entityId: string) => {
      if (!entityId) return "";
      const entities = getEntitiesForLevel(level);
      return (
        entities.find((e: { id: string; name: string }) => e.id === entityId)
          ?.name || ""
      );
    },
    [getEntitiesForLevel]
  );

  const getMappedEntitiesForParent = useCallback(
    (parentLevel: number, parentId: string, childLevel: number) => {
      const key = `${parentLevel}-${parentId}-${childLevel}`;
      return mappedEntities[key] || [];
    },
    [mappedEntities]
  );

  const fetchMappedEntities = useCallback(
    async (parentLevel: number, parentId: string, childLevel: number) => {
      if (!parentId || !childLevel) return;

      setChildLoadingStates((prev) => ({ ...prev, [childLevel]: true }));
      try {
        const response = await getRequest(`/entity/get-mapped/${parentId}`);
        const mapped = response.data.data?.child_entity || [];

        setMappedEntities((prev) => ({
          ...prev,
          [`${parentLevel}-${parentId}-${childLevel}`]: mapped,
        }));
      } catch (error) {
        handleError(error);
      } finally {
        setChildLoadingStates((prev) => ({ ...prev, [childLevel]: false }));
      }
    },
    []
  );

  const handleSelectEntity = useCallback(
    (level: number, entityId: string) => {
      const updatedSelections: { [key: number]: any } = { ...selectedEntities };

      Object.keys(updatedSelections).forEach((key) => {
        const numericKey = parseInt(key, 10);
        if (numericKey >= level) {
          delete updatedSelections[numericKey];
        }
      });

      updatedSelections[level] = entityId;
      setSelectedEntities(updatedSelections);

      const currentLevelIndex = availableLevels.findIndex(
        (l) => l.level_hierarchy === level
      );
      if (currentLevelIndex < availableLevels.length - 1) {
        const nextLevel =
          availableLevels[currentLevelIndex + 1].level_hierarchy;
        fetchMappedEntities(level, entityId, nextLevel);
      }
    },
    [selectedEntities, availableLevels, fetchMappedEntities]
  );

  const openMappingModal = useCallback((level: number, parentId: string) => {
    setMappingState({
      showModal: true,
      level,
      parentId,
      selectedEntities: [],
    });
  }, []);

  const closeMappingModal = useCallback(() => {
    setMappingState(EMPTY_MAPPING_STATE);
  }, []);

  const handleMappingEntitiesChange = useCallback((entities: string[]) => {
    setMappingState((prev) => ({ ...prev, selectedEntities: entities }));
  }, []);

  const mapEntity = useCallback(async () => {
    const { parentId, selectedEntities: entitiesToMap, level } = mappingState;

    if (!parentId || !entitiesToMap?.length) {
      toastApi.warning("Please Select an entity to map");
      return;
    }

    setIsLoading(true);
    try {
      const response = await putRequest(`/entity/map`, {
        parent_id: parentId,
        child_ids: entitiesToMap,
      });

      if (response.success) {
        toastApi.success(response.data.message);
      }

      if (level !== null) {
        fetchMappedEntities(level - 1, parentId, level);
      }

      closeMappingModal();
    } catch (error) {
      handleError(error);
    } finally {
      setIsLoading(false);
    }
  }, [mappingState, fetchMappedEntities, closeMappingModal]);

  return {
    selectedEntities,
    isLoading,
    childLoadingStates,
    mappedEntities,
    mappingState,
    availableLevels,
    isLoadingLevels,
    areQueriesLoading,
    getEntitiesForLevel,
    getEntitiesOptions,
    getLevelName,
    getEntityName,
    getMappedEntitiesForParent,
    handleSelectEntity,
    openMappingModal,
    closeMappingModal,
    handleMappingEntitiesChange,
    mapEntity,
  };
};
