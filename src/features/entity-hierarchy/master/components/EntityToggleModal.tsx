import React from "react";
import ConfirmationModal from "@/components/ui/custom/confirmation-modal";
import { EntityToggleModalProps } from "../../types/entity-hierarchy.types";

const EntityToggleModal: React.FC<EntityToggleModalProps> = ({
  isOpen,
  entity,
  isConfirming,
  onConfirm,
  onCancel,
}) => {
  if (!entity) return null;

  return (
    <ConfirmationModal
      open={isOpen}
      onOpenChange={() => onCancel()}
      title="Confirm Status Change"
      description={
        <>
          Are you sure you want to mark entity <strong>{entity.name}</strong> as{" "}
          <strong>{entity.is_active ? "Inactive" : "Active"}</strong>?
        </>
      }
      onConfirm={onConfirm}
      onCancel={onCancel}
      isConfirming={isConfirming}
    />
  );
};

export default EntityToggleModal;
