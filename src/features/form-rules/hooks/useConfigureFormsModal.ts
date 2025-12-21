import { useState, useEffect, useMemo } from "react";
import {
  SelectedForm,
  AvailableForm,
} from "@/data/interfaces/form-rules.interface";

interface UseConfigureFormsProps {
  isOpen: boolean;
  onClose: () => void;
  availableForms: AvailableForm[];
  currentSelectedForms: SelectedForm[];
  onSave: (newSelectedForms: SelectedForm[]) => void;
}

export const useConfigureForms = ({
  isOpen,
  onClose,
  availableForms,
  currentSelectedForms,
  onSave,
}: UseConfigureFormsProps) => {
  const [selectedForms, setSelectedForms] =
    useState<SelectedForm[]>(currentSelectedForms);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);

  useEffect(() => {
    setSelectedForms(currentSelectedForms);
  }, [currentSelectedForms, isOpen]);

  const handleCheckboxChange = (form: AvailableForm, isChecked: boolean) => {
    let updatedList;
    if (isChecked) {
      const newForm: SelectedForm = {
        form_id: form.id,
        name: form.name,
        sequence_order: selectedForms.length + 1,
      };
      updatedList = [...selectedForms, newForm];
    } else {
      updatedList = selectedForms.filter((sf) => sf.form_id !== form.id);
    }
    const resequencedList = updatedList.map((form, index) => ({
      ...form,
      sequence_order: index + 1,
    }));
    setSelectedForms(resequencedList);
  };

  const handleSave = () => {
    onSave(selectedForms);
    onClose();
  };

  const handleDragStart = (index: number) => setDraggedIndex(index);
  const handleDragOver = (e: React.DragEvent) => e.preventDefault();
  const handleDrop = (targetIndex: number) => {
    if (draggedIndex === null || draggedIndex === targetIndex) return;
    const newList = [...selectedForms];
    const [draggedItem] = newList.splice(draggedIndex, 1);
    newList.splice(targetIndex, 0, draggedItem);

    const resequencedList = newList.map((item, index) => ({
      ...item,
      sequence_order: index + 1,
    }));
    setSelectedForms(resequencedList);
    setDraggedIndex(null);
  };
  const handleDragEnd = () => setDraggedIndex(null);

  const unselectedForms = useMemo(() => {
    const selectedIds = new Set(selectedForms.map((sf) => sf.form_id));
    return availableForms.filter((af) => !selectedIds.has(af.id));
  }, [availableForms, selectedForms]);

  return {
    selectedForms,
    draggedIndex,
    unselectedForms,
    handleCheckboxChange,
    handleSave,
    handleDragStart,
    handleDragOver,
    handleDrop,
    handleDragEnd,
  };
};
