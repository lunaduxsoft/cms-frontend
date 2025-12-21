import React, { useCallback, useMemo } from "react";
import { entityMasterColumns } from "@/components/table/columns/entity-hierarchy/entityMasterColumns";
import { useEntityMaster } from "./master/hooks/useEntityMaster";
import EntityMasterSkeleton from "@/components/ui/skeleton/EntityMasterSkeleton";
import EntityLevelAccordion from "./master/components/EntityLevelAccordions";
import EntityForm from "./master/components/EntityForm";
import EntityToggleModal from "./master/components/EntityToggleModal";
import { Entity, EntityMasterProps } from "./types/entity-hierarchy.types";
import { SmallText } from "@/components/ui/custom/typography";

const EntityMaster: React.FC<EntityMasterProps> = ({ canWrite }) => {
  const {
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
    setPagination,
    setSearch,
  } = useEntityMaster();

  const handleAddNew = useCallback(
    (e: React.MouseEvent, targetLevel: string) => {
      e.stopPropagation();
      setFormState((prev) => ({
        ...prev,
        isOpen: true,
        targetLevel,
        isEditMode: false,
        entityName: "",
        selectedEntityId: null,
      }));
    },
    [setFormState]
  );

  const handleEdit = useCallback(
    (entity: Entity) => {
      setFormState({
        isOpen: true,
        isEditMode: true,
        entityName: entity.name,
        selectedEntityId: entity.id,
        targetLevel: `item-${entity.level_hierarchy}`,
      });
    },
    [setFormState]
  );

  const handleToggleRequest = useCallback(
    (entity: Entity) => {
      setToggleState({ isOpen: true, entity });
    },
    [setToggleState]
  );

  const handleToggleCancel = useCallback(() => {
    setToggleState({ isOpen: false, entity: null });
  }, [setToggleState]);

  const handleEntityNameChange = useCallback(
    (name: string) => {
      setFormState((prev) => ({ ...prev, entityName: name }));
    },
    [setFormState]
  );

  const columns = useMemo(() => {
    return entityMasterColumns({
      onEdit: handleEdit,
      requestToggleConfirmation: handleToggleRequest,
      canWrite,
    });
  }, [handleEdit, handleToggleRequest, canWrite]);

  const selectedLevelTitle = useMemo(() => {
    return (
      activeLevels.find(
        (level) => `item-${level.level_hierarchy}` === formState.targetLevel
      )?.name || "Item"
    );
  }, [activeLevels, formState.targetLevel]);

  if (isLoadingLevels) {
    return <EntityMasterSkeleton />;
  }

  if (activeLevels.length === 0) {
    return (
      <SmallText variant="muted">No active entity levels found.</SmallText>
    );
  }

  const isFormLoading = isCreatingEntity || isUpdatingEntity;

  return (
    <div className="absolute inset-0 p-2 space-y-4 overflow-y-auto">
      <EntityLevelAccordion
        levels={activeLevels}
        entityData={entityData}
        canWrite={canWrite}
        columns={columns}
        onAddNew={handleAddNew}
        onRowClick={handleEdit}
        pagination={pagination}
        setPagination={setPagination}
        search={search}
        setSearch={setSearch}
      />

      <EntityForm
        isOpen={formState.isOpen}
        isEditMode={formState.isEditMode}
        entityName={formState.entityName}
        selectedLevelTitle={selectedLevelTitle}
        isLoading={isFormLoading}
        onClose={resetFormState}
        onEntityNameChange={handleEntityNameChange}
        onSave={handleSaveEntity}
      />

      <EntityToggleModal
        isOpen={toggleState.isOpen}
        entity={toggleState.entity}
        isConfirming={isTogglingStatus}
        onConfirm={handleToggleConfirm}
        onCancel={handleToggleCancel}
      />
    </div>
  );
};

export default EntityMaster;
