import React from "react";
import PageLoader from "@/components/ui/custom/page-loader";
import { useEntityMapping } from "./mapping/hooks/useEntityMapping";
import EntityMappingSkeleton from "@/components/ui/skeleton/EntityMappingSkelton";
import EntityMappingColumn from "./mapping/components/EntityMappingColumns";
import EntityMappingModal from "./mapping/components/EntityMappingModal";
import { EntityMappingProps } from "./types/entity-hierarchy.types";
import { SmallText } from "@/components/ui/custom/typography";

const EntityMapping: React.FC<EntityMappingProps> = ({ canWrite }) => {
  const {
    selectedEntities,
    isLoading,
    childLoadingStates,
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
  } = useEntityMapping();

  if (isLoadingLevels) {
    return <EntityMappingSkeleton />;
  }

  if (areQueriesLoading) {
    return <PageLoader />;
  }

  if (!availableLevels.length) {
    return (
      <SmallText variant="muted">No entity hierarchy levels defined</SmallText>
    );
  }

  return (
    <div className="font-sans rounded-lg bg-white overflow-hidden">
      <div className="flex w-full overflow-x-auto">
        {availableLevels.map((level, index) => {
          const currentLevel = level.level_hierarchy;
          const previousLevel =
            index > 0 ? availableLevels[index - 1].level_hierarchy : null;

          const shouldShow =
            index === 0 ||
            (previousLevel !== null && selectedEntities[previousLevel]);
          if (!shouldShow) return null;

          let entitiesToShow = [];
          if (index === 0) {
            entitiesToShow = getEntitiesForLevel(currentLevel);
          } else if (previousLevel !== null) {
            const parentId = selectedEntities[previousLevel];
            entitiesToShow = getMappedEntitiesForParent(
              previousLevel,
              parentId,
              currentLevel
            );
          }

          const selectedEntityId = selectedEntities[currentLevel];
          const previousSelectedName = previousLevel
            ? getEntityName(previousLevel, selectedEntities[previousLevel])
            : null;
          const previousLevelName = previousLevel
            ? getLevelName(previousLevel)
            : null;
          const parentId = previousLevel
            ? selectedEntities[previousLevel]
            : undefined;

          return (
            <EntityMappingColumn
              key={currentLevel}
              level={currentLevel}
              levelName={level.name}
              entities={entitiesToShow}
              selectedEntityId={selectedEntityId}
              isLoading={childLoadingStates[currentLevel] || false}
              canWrite={canWrite}
              previousSelectedName={previousSelectedName}
              previousLevelName={previousLevelName}
              showAddButton={index > 0}
              parentId={parentId}
              onSelectEntity={handleSelectEntity}
              onAddMapping={openMappingModal}
            />
          );
        })}
      </div>

      <EntityMappingModal
        isOpen={mappingState.showModal}
        isLoading={isLoading}
        modalLevel={mappingState.level}
        modalParentId={mappingState.parentId}
        selectedEntities={mappingState.selectedEntities}
        entityOptions={
          mappingState.level && mappingState.parentId
            ? getEntitiesOptions(mappingState.level, mappingState.parentId)
            : []
        }
        getLevelName={getLevelName}
        getEntityName={getEntityName}
        onClose={closeMappingModal}
        onEntitiesChange={handleMappingEntitiesChange}
        onSubmit={mapEntity}
      />
    </div>
  );
};

export default EntityMapping;
