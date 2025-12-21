import SheetModal from "@/components/ui/custom/sheet-modal";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Field, FormField } from "../types/form-details.types";
import { handleError } from "@/utils/shared.utils";
import { SearchBar } from "@/components/ui/custom/search-bar";
import { useFields } from "../hooks/useFields";
import { useSubFormDetails } from "../hooks/useSubFormDetails";
import { Loader2, Plus } from "lucide-react";
import RightTabs from "./RightTabs";
import { Button } from "@/components/ui/button";
import FieldAddModal from "./FieldAddModal";
import { iconMap } from "@/utils/icon-map";
import FieldEditModal from "./FieldEditModal";
import { FormFieldType } from "@/data/enums/form-fields.enums";
import FieldsPool from "./sub-form/FieldsPool";
import SelectedFieldsList from "./sub-form/SelectedFieldsList";

interface SubFormConfigProps {
  isOpen: boolean;
  onClose: () => void;
  field: FormField;
  canWrite?: boolean;
}

const SubFormConfig: React.FC<SubFormConfigProps> = ({
  isOpen,
  onClose,
  field,
  canWrite = true,
}) => {
  const { fields, fetchFields, isLoading: isLoadingFields } = useFields();
  const [activeRightTab, setActiveRightTab] = useState<
    "fields" | "dependencies" | "copydown"
  >("fields");
  const [rightPanelSearchTerm, setRightPanelSearchTerm] = useState("");
  const [editableField, setEditableField] = useState<any>(null);
  const [fieldModal, setFieldModal] = useState(false);
  const [draggedItem, setDraggedItem] = useState<string | null>(null);
  const SettingsIcon = iconMap["Settings"];

  const {
    selectedFormFields,
    addFieldToForm,
    handleDeleteFormField,
    handleReorderFormField,
    loading: subFormLoading,
    fetchFormData,
    handleQuickViewToggle,
    handleToggleActiveStatus,
    handleMandatoryToggle,
    handleQuickAddToggle,
  } = useSubFormDetails({
    id: field.sub_form_id || "",
    isSubFormConfig: true,
    subFormId: field.sub_form_id,
  });

  const selectedFormFieldsRef = useRef(selectedFormFields);

  useEffect(() => {
    selectedFormFieldsRef.current = selectedFormFields;
  }, [selectedFormFields]);

  useEffect(() => {
    if (editableField) {
      const updatedFieldData = selectedFormFields.find(
        (f) => f.id === editableField.id
      );
      if (updatedFieldData) {
        setEditableField(updatedFieldData);
      }
    }
  }, [selectedFormFields]);

  const [poolSearchQuery, setPoolSearchQuery] = useState("");

  const filteredFields = useMemo(() => {
    return fields.filter((field: Field) =>
      field.name.toLowerCase().includes(poolSearchQuery.toLowerCase())
    );
  }, [fields, poolSearchQuery]);

  const filteredSelectedFormFields = useMemo(() => {
    const filtered = selectedFormFields.filter(
      (field: any) => field.form_field_type !== "SUBFORM"
    );
    if (!rightPanelSearchTerm) return filtered;
    return filtered.filter((field: any) =>
      field.name.toLowerCase().includes(rightPanelSearchTerm.toLowerCase())
    );
  }, [selectedFormFields, rightPanelSearchTerm]);

  const handleAddOrRemoveFieldStable = useCallback(
    async (isChecked: boolean, masterField: Field) => {
      const currentSelectedFields = selectedFormFieldsRef.current;
      try {
        if (isChecked) {
          await addFieldToForm(masterField.id, masterField.name.trim());
        } else {
          const fieldToRemove = currentSelectedFields.find(
            (sf) => sf.field?.id === masterField.id
          );
          if (fieldToRemove) {
            await handleDeleteFormField(fieldToRemove.id);
          }
        }
      } catch (error: any) {
        handleError(error);
      }
    },
    [addFieldToForm, handleDeleteFormField]
  );

  const handleDropOnPanel = useCallback(
    async (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      try {
        const data = JSON.parse(e.dataTransfer.getData("application/json"));
        if (data.isFromPool) {
          const fieldData = data.fieldData as Field;
          await addFieldToForm(fieldData.id, fieldData.name.trim());
        }
      } catch (error) {
        console.error("Failed to handle drop:", error);
      }
    },
    [addFieldToForm]
  );

  const handlePanelDragOver = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
    },
    []
  );

  return (
    <SheetModal
      title={field.name}
      isOpen={isOpen}
      onClose={onClose}
      maxWidth="max-w-6xl"
      hideFooter
    >
      {editableField && (
        <FieldEditModal
          editableFieldId={editableField.id}
          setEditableField={setEditableField}
          onSuccess={fetchFormData}
        />
      )}

      {fieldModal && (
        <FieldAddModal
          isOpen={fieldModal}
          onClose={() => setFieldModal(false)}
          onFieldCreateSuccess={async (
            id,
            name,
            _sequence,
            properties,
            _formFieldType
          ) => {
            await addFieldToForm(
              id,
              name,
              undefined,
              properties,
              FormFieldType.FIELD
            );
            await fetchFields();
          }}
        />
      )}

      {subFormLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
        </div>
      ) : (
        <div className="flex h-full">
          <FieldsPool
            poolSearchQuery={poolSearchQuery}
            setPoolSearchQuery={setPoolSearchQuery}
            isLoadingFields={isLoadingFields}
            filteredFields={filteredFields}
            onCheckChange={handleAddOrRemoveFieldStable}
            canWrite={canWrite}
          />

          <div className="w-full lg:w-2/3 flex flex-col h-full border-l">
            <div className="border-b px-8 pr-4 flex items-center justify-between gap-6 min-h-[58px]">
              <RightTabs
                activeRightTab={activeRightTab}
                setActiveRightTab={setActiveRightTab}
                formType="SUB_FORM"
              />
              {canWrite && (
                <div className="flex gap-2">
                  <Button onClick={() => setFieldModal(true)}>
                    <Plus className="mr-1 h-4 w-4" /> New Form Field
                  </Button>
                  <Button variant="outline" className="font-light hidden">
                    <SettingsIcon />
                  </Button>
                </div>
              )}
            </div>
            {activeRightTab === "fields" && (
              <div className="p-4 px-8 border-b">
                <SearchBar
                  value={rightPanelSearchTerm}
                  onChange={(e) => setRightPanelSearchTerm(e.target.value)}
                  onClear={() => setRightPanelSearchTerm("")}
                  placeholder="Search..."
                />
              </div>
            )}
            {activeRightTab === "fields" && (
              <SelectedFieldsList
                filteredSelectedFormFields={filteredSelectedFormFields}
                rightPanelSearchTerm={rightPanelSearchTerm}
                onDrop={handleDropOnPanel}
                onDragOver={handlePanelDragOver}
                setEditableField={setEditableField}
                handleDeleteFormField={handleDeleteFormField}
                handleReorderFormField={handleReorderFormField}
                addFieldToForm={addFieldToForm}
                draggedItem={draggedItem}
                setDraggedItem={setDraggedItem}
                canWrite={canWrite}
                handleToggleActiveStatus={handleToggleActiveStatus}
                handleQuickViewToggle={handleQuickViewToggle}
                handleMandatoryToggle={handleMandatoryToggle}
                handleQuickAddToggle={handleQuickAddToggle}
              />
            )}
          </div>
        </div>
      )}
    </SheetModal>
  );
};

export default SubFormConfig;
