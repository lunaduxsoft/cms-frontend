import React, { useState } from "react";
import { GripVertical, MoreVertical } from "lucide-react";
import { BiPencil } from "react-icons/bi";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { SmallText, ExtraSmallText } from "@/components/ui/custom/typography";
import { toastApi } from "@/components/toast/ToastProvider";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Field,
  SubFormSortableItemProps,
  ValidationRules,
} from "../../types/form-details.types";
import ConfirmationModal from "@/components/ui/custom/confirmation-modal";
import { truncateString } from "@/utils/string.utils";
import { MdHideSource } from "react-icons/md";

const SubFormSortableItem: React.FC<SubFormSortableItemProps> = ({
  field,
  setEditableField,
  handleDeleteFormField,
  handleReorderFormField,
  addFieldToForm,
  draggedItem,
  setDraggedItem,
  canWrite,
  handleToggleActiveStatus,
  handleQuickViewToggle,
  handleMandatoryToggle,
  handleQuickAddToggle,
}) => {
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const [isToggleModalOpen, setIsToggleModalOpen] = useState(false);
  const [isConfirmingToggle, setIsConfirmingToggle] = useState(false);
  const [toggleNextState, setToggleNextState] = useState<boolean | null>(null);

  let validationRules: ValidationRules = {};

  try {
    if (field.validation_rules) {
      if (typeof field.validation_rules === "string") {
        validationRules = JSON.parse(field.validation_rules);
      } else if (typeof field.validation_rules === "object") {
        validationRules = field.validation_rules;
      }
    }
  } catch (e) {
    console.error("Failed to parse validation_rules:", e);
  }

  const handleConfirmToggle = async () => {
    if (toggleNextState == null) return;

    setIsConfirmingToggle(true);
    try {
      await handleToggleActiveStatus(field.id, field.is_active);
    } finally {
      setIsConfirmingToggle(false);
      setIsToggleModalOpen(false);
    }
  };

  const handleOpenDeleteModal = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setIsDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    setIsConfirmingDelete(true);
    try {
      await handleDeleteFormField(field.id);
    } finally {
      setIsConfirmingDelete(false);
      setIsDeleteModalOpen(false);
    }
  };

  const handleDragStart = (e: React.DragEvent<HTMLDivElement>) => {
    e.stopPropagation();
    e.dataTransfer.setData(
      "application/json",
      JSON.stringify({ formFieldId: field.id })
    );
    e.dataTransfer.effectAllowed = "move";
    e.currentTarget.classList.add("dragging-item");
    setDraggedItem(field.id);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    e.dataTransfer.dropEffect = "move";
    if (field.id !== draggedItem) {
      e.currentTarget.classList.add("drag-over-active");
    }
  };

  const handleDragLeave = (e: React.DragEvent<HTMLElement>) => {
    e.stopPropagation();
    e.currentTarget.classList.remove("drag-over-active");
  };

  const handleDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    e.currentTarget.classList.remove("drag-over-active");
    setDraggedItem(null);

    try {
      const data = JSON.parse(e.dataTransfer.getData("application/json"));

      if (data.isFromPool) {
        const fieldData = data.fieldData as Field;
        await addFieldToForm(
          fieldData.id,
          fieldData.name.trim(),
          field.sequence_order
        );
      } else if (data.formFieldId && data.formFieldId !== field.id) {
        await handleReorderFormField(data.formFieldId, field.id);
      }
    } catch (error) {
      toastApi.error("An error occurred during the drop operation.");
      console.error("Drop Error:", error);
    }
  };

  const handleDragEnd = (e: React.DragEvent<HTMLDivElement>) => {
    e.stopPropagation();
    setDraggedItem(null);
    document.querySelectorAll(".dragging-item").forEach((el) => {
      el.classList.remove("dragging-item");
    });
    document.querySelectorAll(".drag-over-active").forEach((el) => {
      el.classList.remove("drag-over-active");
    });
  };

  return (
    <>
      <style>{`
        .card-item {
          transition: all 0.2s ease-in-out;
        }
        .dragging-item {
          opacity: 0.5;
          background-color: #e0e7ff !important;
          border-style: dashed;
        }
        .drag-over-active {
          border-top: 3px solid #1A73E8;
          background-color: #f0f9ff;
        }
        .submitting-overlay {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background-color: rgba(255, 255, 255, 0.7);
          display: flex;
          justify-content: center;
          align-items: center;
          z-index: 10;
        }
      `}</style>

      <div className="relative px-4 rounded-sm">
        <div className="mb-4 group">
          <div className="px-4">
            <div
              draggable
              onDragStart={handleDragStart}
              onDragEnd={handleDragEnd}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => {
                if (!canWrite) return;
                if (!field.is_active) return;
                setEditableField(field);
              }}
              className={`card-item relative flex items-center gap-4 justify-between p-4 border rounded-sm bg-white transition-all ${
                field.is_active
                  ? "hover:bg-gray-50 cursor-pointer"
                  : "inactive-field"
              }`}
            >
              <div className="cursor-grab touch-none p-1 -ml-1 text-[#DADCE0]">
                {canWrite && (
                  <GripVertical
                    size={20}
                    className="text-gray-400 cursor-grab flex-shrink-0 touch-none"
                    aria-label="Drag to reorder"
                  />
                )}
              </div>
              <div className="flex flex-col gap-1 w-full">
                <SmallText variant="primary">{field.name}</SmallText>
                <div className="flex items-center gap-2 text-xs text-gray-500 mt-1">
                  <label
                    htmlFor={`mandatory-${field.id}`}
                    className="flex items-center gap-1 cursor-pointer"
                  >
                    <Checkbox
                      id={`mandatory-${field.id}`}
                      className="h-4 w-4 mr-1"
                      checked={validationRules.mandatory || false}
                      onCheckedChange={async (checked) => {
                        if (!canWrite) return;
                        await handleMandatoryToggle(field.id, Boolean(checked));
                      }}
                    />
                    <ExtraSmallText variant="muted">Mandatory</ExtraSmallText>
                  </label>
                  <span className="mx-1">|</span>
                  <label
                    htmlFor={`quick-view-${field.id}`}
                    className="flex items-center gap-1 cursor-pointer"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Checkbox
                      id={`quick-view-${field.id}`}
                      className="h-4 w-4"
                      checked={field.is_quick_view || false}
                      onCheckedChange={async (checked) => {
                        if (!canWrite) return;
                        await handleQuickViewToggle(field.id, Boolean(checked));
                      }}
                    />
                    <ExtraSmallText variant="muted">Quick View</ExtraSmallText>
                  </label>

                  <span>|</span>
                  <label
                    htmlFor={`mandatory-${field.id}`}
                    className="flex items-center gap-1 cursor-pointer"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Checkbox
                      id={`mandatory-${field.id}`}
                      className="h-4 w-4"
                      checked={field.isQuickAddEnabled || false}
                      onCheckedChange={async (checked) => {
                        if (!canWrite) return;
                        await handleQuickAddToggle(field.id, Boolean(checked));
                      }}
                    />
                    <ExtraSmallText variant="muted">Quick Add</ExtraSmallText>
                  </label>
                  <span className="mx-1">|</span>
                  <ExtraSmallText variant="muted">
                    Field Type –{" "}
                    <span className="font-medium capitalize">
                      {field?.field?.type || "Dropdown"}
                    </span>
                  </ExtraSmallText>
                </div>
              </div>
              {canWrite && (
                <div className="flex items-center gap-2 ml-4">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setEditableField(field)}
                    className="text-muted font-light"
                  >
                    <BiPencil className="mr-1 h-4 w-4" /> Edit
                  </Button>
                  <DropdownMenu modal={false}>
                    <DropdownMenuTrigger asChild>
                      <button
                        onClick={(e) => e.stopPropagation()}
                        className="force-pointer-events p-2 hover:bg-gray-100 rounded-md"
                      >
                        <MoreVertical className="h-4 w-4" />
                      </button>
                    </DropdownMenuTrigger>

                    <DropdownMenuContent align="end" className="w-40">
                      <DropdownMenuItem
                        onClick={(e) => {
                          e.stopPropagation();
                          setToggleNextState(!field.is_active);
                          setIsToggleModalOpen(true);
                        }}
                      >
                        {field.is_active
                          ? "Mark as Inactive"
                          : "Mark as Active"}
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        className="text-red-500"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleOpenDeleteModal();
                        }}
                      >
                        Remove
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      <ConfirmationModal
        open={isDeleteModalOpen}
        onOpenChange={setIsDeleteModalOpen}
        title={`Remove "${field.name}"?`}
        description="Are you sure you want to remove this field from the form? This action cannot be undone."
        onConfirm={handleConfirmDelete}
        onCancel={() => setIsDeleteModalOpen(false)}
        isConfirming={isConfirmingDelete}
        confirmText="Remove"
        confirmIcon={<MdHideSource />}
      />
      <ConfirmationModal
        open={isToggleModalOpen}
        onOpenChange={setIsToggleModalOpen}
        title={
          toggleNextState
            ? `Mark "${truncateString(field.name, 30)}" as Active?`
            : `Mark "${truncateString(field.name, 30)}" as Inactive?`
        }
        description={
          toggleNextState
            ? "Are you sure you want to activate this field?"
            : "Are you sure you want to deactivate this field?"
        }
        onConfirm={handleConfirmToggle}
        onCancel={() => setIsToggleModalOpen(false)}
        isConfirming={isConfirmingToggle}
        confirmText={toggleNextState ? "Mark as Active" : "Mark as Inactive"}
      />
    </>
  );
};

export default SubFormSortableItem;
