import React from "react";
import { GripVertical } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  SelectedForm,
  AvailableForm,
} from "@/data/interfaces/form-rules.interface";
import SheetModal from "@/components/ui/custom/sheet-modal";
import { useConfigureForms } from "../hooks/useConfigureFormsModal";

interface ConfigureFormsModalProps {
  isOpen: boolean;
  onClose: () => void;
  availableForms: AvailableForm[];
  currentSelectedForms: SelectedForm[];
  onSave: (newSelectedForms: SelectedForm[]) => void;
}

const ConfigureFormsModal: React.FC<ConfigureFormsModalProps> = (props) => {
  const {
    selectedForms,
    draggedIndex,
    unselectedForms,
    handleCheckboxChange,
    handleSave,
    handleDragStart,
    handleDragOver,
    handleDrop,
    handleDragEnd,
  } = useConfigureForms(props);

  return (
    <SheetModal
      isOpen={props.isOpen}
      onClose={props.onClose}
      title="Configure Forms"
      onSave={handleSave}
      childClassName="flex flex-col"
    >
      <div className="p-6 flex-1 overflow-y-auto">
        <ScrollArea className="h-full pr-4 -mr-4">
          <ul className="space-y-2">
            {selectedForms.map((form, index) => (
              <li
                key={form.form_id}
                draggable
                onDragStart={() => handleDragStart(index)}
                onDragOver={handleDragOver}
                onDrop={() => handleDrop(index)}
                onDragEnd={handleDragEnd}
                className={`flex items-center p-3 border rounded cursor-grab transition-all ${
                  draggedIndex === index
                    ? "opacity-50 bg-blue-50"
                    : "opacity-100 bg-white"
                }`}
              >
                <GripVertical size={18} className="mr-2 text-gray-400" />
                <Checkbox
                  id={`form-${form.form_id}`}
                  checked={true}
                  onCheckedChange={(checked) =>
                    handleCheckboxChange(
                      { id: form.form_id, name: form.name },
                      !!checked
                    )
                  }
                  className="mr-3"
                />
                <label htmlFor={`form-${form.form_id}`} className="text-sm">
                  {form.name}
                </label>
              </li>
            ))}

            {unselectedForms.map((form) => (
              <li
                key={form.id}
                className="flex border rounded items-center p-3 rounded-md"
              >
                <GripVertical size={18} className="mr-2 text-gray-200" />{" "}
                <Checkbox
                  id={`form-${form.id}`}
                  checked={false}
                  onCheckedChange={(checked) =>
                    handleCheckboxChange(form, !!checked)
                  }
                  className="mr-3"
                />
                <label htmlFor={`form-${form.id}`} className="text-sm">
                  {form.name}
                </label>
              </li>
            ))}
          </ul>
        </ScrollArea>
      </div>
    </SheetModal>
  );
};

export default ConfigureFormsModal;
