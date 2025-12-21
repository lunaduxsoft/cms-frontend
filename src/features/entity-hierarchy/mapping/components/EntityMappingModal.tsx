import React from "react";
import Select from "@/components/ui/custom/search-select";
import SheetModal from "@/components/ui/custom/sheet-modal";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { EntityMappingModalProps } from "../../types/entity-hierarchy.types";

const EntityMappingModal: React.FC<EntityMappingModalProps> = ({
  isOpen,
  isLoading,
  modalLevel,
  modalParentId,
  selectedEntities,
  entityOptions,
  getLevelName,
  getEntityName,
  onClose,
  onEntitiesChange,
  onSubmit,
}) => {
  const title = `Map ${modalLevel ? getLevelName(modalLevel) : ""} to ${
    modalLevel ? getLevelName(modalLevel - 1) : ""
  }`;
  return (
    <SheetModal
      isOpen={isOpen}
      title={title}
      onClose={onClose}
      onSave={onSubmit}
    >
      <div className="p-6">
        {isLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-10 w-full rounded-md" />
          </div>
        ) : (
          <div>
            {" "}
            <Label>
              Select {modalLevel ? getLevelName(modalLevel) : ""} to map to{" "}
              {modalLevel && modalParentId
                ? getEntityName(modalLevel - 1, modalParentId)
                : ""}
            </Label>
            <Select
              value={selectedEntities}
              onValueChange={(value) =>
                onEntitiesChange(Array.isArray(value) ? value : [value])
              }
              placeholder={`Select ${
                modalLevel ? getLevelName(modalLevel) : ""
              }`}
              options={entityOptions}
              multi={true}
              search={true}
              allowSelectAll={true}
            />
          </div>
        )}
      </div>
    </SheetModal>
  );
};

export default EntityMappingModal;
