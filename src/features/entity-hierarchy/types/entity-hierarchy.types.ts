import { PaginationInfo } from "@/data/interfaces/shared.interface";
import { PaginationState } from "@tanstack/react-table";
import React from "react";

export interface EntityLevelPayload {
  id?: string;
  name: string;
  level_hierarchy: number;
}

export interface EntityLevel {
  id?: string;
  name: string;
  level_hierarchy: number;
  is_active: boolean;
}
export interface EntityLevelResponse {
  data: EntityLevel[];
  pagination: PaginationInfo;
}
export interface EntityLevelArgs {
  id: string;
  page: number;
  limit: number;
  search?: string;
}

export interface Entity {
  id: string;
  name: string;
  level_hierarchy: number;
  is_active?: boolean;
}

export interface CreateEntityPayload {
  name: string;
  level_hierarchy_id: number;
}

export interface UpdateEntityPayload {
  name: string;
}

export interface ToggleEntityStatusPayload {
  status: boolean;
}

export interface SingleEntityResponse {
  data: Entity[];
}

export interface EntityFormState {
  isOpen: boolean;
  isEditMode: boolean;
  entityName: string;
  selectedEntityId: string | null;
  targetLevel: string;
}

export interface ToggleState {
  isOpen: boolean;
  entity: Entity | null;
}

export interface EntityFormProps {
  isOpen: boolean;
  isEditMode: boolean;
  entityName: string;
  selectedLevelTitle: string;
  isLoading: boolean;
  onClose: () => void;
  onEntityNameChange: (name: string) => void;
  onSave: () => void;
}

export interface EntityToggleModalProps {
  isOpen: boolean;
  entity: Entity | null;
  isConfirming: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export interface EntityLevelAccordionProps {
  levels: EntityLevel[];
  entityData: Record<
    number,
    {
      data: Entity[];
      paginationInfo: PaginationInfo | null;
      isLoading: boolean;
    }
  >;
  canWrite: boolean;
  columns: any;
  onAddNew: (e: React.MouseEvent, targetLevel: string) => void;
  onRowClick?: (entity: Entity) => void;
  pagination: Record<string, PaginationState>;
  setPagination: React.Dispatch<
    React.SetStateAction<Record<string, PaginationState>>
  >;
  search: Record<string, string>;
  setSearch: React.Dispatch<React.SetStateAction<Record<string, string>>>;
}
export interface entityResponse {
  statusCode: number;
  message: string;
  timestamp: string;
}

export interface EntityMappingProps {
  canWrite: boolean;
}

export interface EntityMasterProps {
  canWrite: boolean;
}

export interface MappingState {
  showModal: boolean;
  level: number | null;
  parentId: string | null;
  selectedEntities: string[];
}

export interface EntityMappingModalProps {
  isOpen: boolean;
  isLoading: boolean;
  modalLevel: number | null;
  modalParentId: string | null;
  selectedEntities: string[];
  entityOptions: Array<{ id: string; name: string }>;
  getLevelName: (level: number) => string;
  getEntityName: (level: number, entityId: string) => string;
  onClose: () => void;
  onEntitiesChange: (entities: string[]) => void;
  onSubmit: () => void;
}

export interface EntityMappingHeaderProps {
  level: number;
  title: string;
  selectedItemName?: string | null;
  selectedItemType?: string | null;
  showAddButton: boolean;
  canWrite: boolean;
  parentId?: string;
  onAddMapping?: (level: number, parentId: string) => void;
}

export interface EntityMappingColumnProps {
  level: number;
  levelName: string;
  entities: any[];
  selectedEntityId?: string;
  isLoading: boolean;
  canWrite: boolean;
  previousSelectedName?: string | null;
  previousLevelName?: string | null;
  showAddButton: boolean;
  onSelectEntity: (level: number, entityId: string) => void;
  onAddMapping?: (level: number, parentId: string) => void;
  parentId?: string;
}

export interface LevelState {
  id?: string;
  name: string;
  level_hierarchy: number;
  is_active: boolean;
}

export interface EntityLevelItemProps {
  index: number;
  level: {
    name: string;
    is_active: boolean;
  };
  canWrite: boolean;
  checkboxDisabled: boolean;
  inputDisabled: boolean;
  onCheckboxChange: (index: number) => void;
  onNameChange: (index: number, name: string) => void;
}

export interface EntitySettingsProps {
  canWrite: boolean;
}
