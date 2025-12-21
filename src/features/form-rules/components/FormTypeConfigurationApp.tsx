import React from "react";
import { GripVertical } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import PageLoader from "@/components/ui/custom/page-loader";
import ConfigureFormsModal from "./ConfigureFormsModal";
import { useFormTypeConfiguration } from "../hooks/useFormTypeConfigurationApp";

interface FormTypeConfigurationAppProps {
  data: any[] | undefined;
  onSave: (payload: any[]) => void;
}

const FormTypeConfigurationApp: React.FC<FormTypeConfigurationAppProps> = ({
  data,
  onSave,
}) => {
  const {
    configuredTypes,
    loading,
    error,
    isModalOpen,
    configuringType,
    draggedIndex,
    allAvailableTypesToShow,
    handleCheckboxChange,
    openConfigureModal,
    handleSaveFormsForType,
    handleDragStart,
    handleDragOver,
    handleDrop,
    handleDragEnd,
    setIsModalOpen,
  } = useFormTypeConfiguration(data, onSave);

  if (loading) return <PageLoader />;
  if (error) return <div className="text-red-600 p-4">Error: {error}</div>;

  return (
    <div className="w-full">
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left font-light">
          <thead className="capitalize text-sm border-y">
            <tr>
              <th scope="col" className="p-4 w-10 font-light"></th>
              <th scope="col" className="p-4 w-12 font-light"></th>
              <th scope="col" className="px-6 py-3 font-light">
                Applicable Form Type
              </th>
              <th scope="col" className="px-6 py-3 font-light">
                Action
              </th>
            </tr>
          </thead>

          <tbody>
            {configuredTypes.map((configuredType, index) => (
              <tr
                key={configuredType.id}
                className={`bg-white border-b transition-opacity ${
                  draggedIndex === index ? "opacity-50" : "opacity-100"
                }`}
                draggable
                onDragStart={() => handleDragStart(index)}
                onDragOver={handleDragOver}
                onDrop={() => handleDrop(index)}
                onDragEnd={handleDragEnd}
              >
                <td className="px-4 py-4 cursor-grab text-gray-400">
                  <GripVertical size={18} />
                </td>
                <td className="p-4">
                  <Checkbox
                    checked={true}
                    onCheckedChange={(checked) =>
                      handleCheckboxChange(configuredType, !!checked)
                    }
                  />
                </td>
                <td className="px-6 py-4 text-primary font-light">
                  {configuredType.name}
                </td>

                <td className="px-6 py-4">
                  {configuredType.selected_forms.length > 0 ? (
                    <div>
                      <span className="text-gray-600">
                        {configuredType.selected_forms.length} forms configured,{" "}
                      </span>
                      <Button
                        variant="link"
                        className="p-0 h-auto"
                        onClick={() => openConfigureModal(configuredType)}
                      >
                        click to edit
                      </Button>
                    </div>
                  ) : (
                    <Button
                      variant="link"
                      className="p-0 h-auto"
                      onClick={() => openConfigureModal(configuredType)}
                    >
                      Configure forms
                    </Button>
                  )}
                </td>
              </tr>
            ))}
            {allAvailableTypesToShow.map((type) => (
              <tr
                key={type.id}
                className="bg-white border-b hover:bg-gray-50/50"
              >
                <td className="px-4 py-4 text-gray-200">
                  <GripVertical size={18} />
                </td>
                <td className="p-4">
                  <Checkbox
                    checked={false}
                    onCheckedChange={(checked) =>
                      handleCheckboxChange(type, !!checked)
                    }
                  />
                </td>
                <td className="px-6 py-4 font-light text-primary">
                  {type.name}
                </td>
                <td className="px-6 py-4 text-gray-400">
                  Check Form Type to configure
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {isModalOpen && configuringType && (
        <ConfigureFormsModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          availableForms={configuringType.all_available_forms_for_type}
          currentSelectedForms={configuringType.selected_forms}
          onSave={handleSaveFormsForType}
        />
      )}
    </div>
  );
};

export default FormTypeConfigurationApp;
