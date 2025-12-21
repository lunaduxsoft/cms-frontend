import React, { useState, useMemo, useEffect } from "react";
import { Plus, Move, ListChecks } from "lucide-react";
import { CiImport } from "react-icons/ci";
import { Button } from "@/components/ui/button";
import { SearchBar } from "@/components/ui/custom/search-bar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { usePermissions } from "@/routes/context/PermissionContext";
import { actionPermissions } from "@/routes/constants/permissionRouteMapping";
import FieldAddModal from "@/features/form-fields/components/FieldAddModal";
import SectionEditModal from "@/features/form-fields/components/SectionEditModal";
import DependencyField from "../../../../features/form-fields/components/DependencyField";
import AddEditDependencyModal from "../../../../features/form-fields/components/AddDependency";
import CopydownFields from "../../../../features/form-fields/components/CopydownFields";
import AddEditCopyCopyDown from "../../../../features/form-fields/components/AddCopydown";
import ImportModal from "../../../../features/form-fields/components/ImportField";
import { useFields } from "@/features/form-fields/hooks/useFields";
import { useFormDetails } from "@/features/form-fields/hooks/useFormDetails";
import {
  Field,
  ApiField,
} from "@/features/form-fields/types/form-details.types";
import FormDetailsSkeleton from "@/components/ui/skeleton/FormDetailsSkeleton";
import DraggablePoolField from "@/features/form-fields/components/DraggablePoolField";
import RightTabs from "@/features/form-fields/components/RightTabs";
import SortableItem from "@/features/form-fields/components/SortableItem";
import { Paragraph, SmallText } from "@/components/ui/custom/typography";
import SubFormConfig from "@/features/form-fields/components/SubFormConfig";
import FieldEditModal from "@/features/form-fields/components/FieldEditModal";
import { FormFieldType } from "@/data/enums/form-fields.enums";
import SubmissionValidationFields from "@/features/form-fields/components/SubmissionValidationsFields";
import AddSubmissionValidationModal from "@/features/form-fields/components/AddSubmissionValidation";

const FormDetails: React.FC = () => {
  const { hasPermission } = usePermissions();
  const { fields, fetchFields } = useFields();
  const {
    formData,
    selectedFormFields,
    loading,
    isUpdatingSelection,
    pageId,
    addFieldToForm,
    handleDeleteFormField,
    handleDeleteSubForm,
    handleReorderFormField,
    handleSaveSection,
    fetchFormData,
    handleSaveSubForm,
    handleToggleActiveStatus,
    handleQuickViewToggle,
    handleMandatoryToggle,
    handleQuickAddToggle,
  } = useFormDetails();

  const [poolSearchQuery, setPoolSearchQuery] = useState("");
  const [visibleSectionInputId, setVisibleSectionInputId] = useState<
    string | null
  >(null);
  const [fieldModal, setFieldModal] = useState(false);
  const [editableField, setEditableField] = useState<any>(null);
  const [editSection, setEditSection] = useState<any>(null);
  const [editSubForm, setEditSubForm] = useState<any>(null);
  const [rightPanelSearchTerm, setRightPanelSearchTerm] = useState("");
  const [activeRightTab, setActiveRightTab] = useState<
    "fields" | "dependencies" | "copydown" | "submissionValidation"
  >("fields");
  const [addDependencyModal, setAddDependencyModal] = useState(false);
  const [addSubmissionValidationModal, setAddSubmissionValidationModal] =
    useState(false);
  const [copydownModal, setCopydownModal] = useState(false);
  const [draggedItem, setDraggedItem] = useState<string | null>(null);
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [importType, setImportType] = useState<
    "formFields" | "dropdownOptions"
  >("formFields");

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

  const canWrite = hasPermission(actionPermissions.MANAGE_FORMS_AND_FIELDS);

  const filteredFields = useMemo(() => {
    return fields.filter((field: any) =>
      field.name.toLowerCase().includes(poolSearchQuery.toLowerCase())
    );
  }, [fields, poolSearchQuery]);

  const filteredSelectedFormFields = useMemo(() => {
    if (!rightPanelSearchTerm) return selectedFormFields;
    return selectedFormFields.filter((field: any) =>
      field.name.toLowerCase().includes(rightPanelSearchTerm.toLowerCase())
    );
  }, [selectedFormFields, rightPanelSearchTerm]);

  const apiFormFields = useMemo((): ApiField[] => {
    return selectedFormFields
      .filter((field) => field.field !== null)
      .map((field) => ({
        ...field,
        field: {
          name: field.field!.name,
          type: field.field!.type,
          options: field.field!.options,
        },
      }));
  }, [selectedFormFields]);

  const handleAddOrRemoveFieldByCheckbox = async (
    isChecked: boolean,
    masterField: Field
  ) => {
    if (isUpdatingSelection) return;
    try {
      if (isChecked) {
        await addFieldToForm(masterField.id, masterField.name.trim());
      } else {
        const fieldToRemove = selectedFormFields.find(
          (sf) => sf.field?.id === masterField.id
        );
        if (fieldToRemove) {
          await handleDeleteFormField(fieldToRemove.id);
        }
      }
    } catch (error: any) {
      console.error("Failed to process checkbox change:", error.message);
    }
  };

  const handleDropOnPanel = async (e: React.DragEvent<HTMLDivElement>) => {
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
  };

  const handlePanelDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
  };

  const handleOpenImportModal = (type: "formFields" | "dropdownOptions") => {
    setImportType(type);
    setImportModalOpen(true);
  };

  if (loading && !formData?.id) {
    return <FormDetailsSkeleton />;
  }

  return (
    <>
      <div className="flex h-[calc(100vh-4.1rem)]  m-[-16px] overflow-hidden">
        <div className="w-full lg:w-1/3 lg:border-r pt-[12px] flex flex-col">
          <div className="z-10 border-b px-4">
            <SearchBar
              value={poolSearchQuery}
              onChange={(e) => setPoolSearchQuery(e.target.value)}
              onClear={() => setPoolSearchQuery("")}
              placeholder="Search fields from the pool..."
              className="mb-[11px]"
            />
          </div>
          <div className="space-y-1 overflow-y-auto px-4 mt-4 flex-grow">
            {filteredFields.map((field) => (
              <DraggablePoolField
                key={field.id}
                field={field}
                isAlreadyAdded={false}
                onCheckChange={handleAddOrRemoveFieldByCheckbox}
                canWrite={canWrite}
              />
            ))}
          </div>
        </div>
        <div className="w-full lg:w-2/3 flex flex-col h-full">
          <div className="border-b px-8 pr-4 flex items-center justify-between gap-6 min-h-[58px]">
            <RightTabs
              activeRightTab={activeRightTab}
              setActiveRightTab={setActiveRightTab}
              formType="MAIN_FORM"
            />
            {canWrite && (
              <div>
                {activeRightTab === "dependencies" ? (
                  <Button onClick={() => setAddDependencyModal(true)}>
                    <Plus className="mr-1 h-4 w-4" /> Add Dependency
                  </Button>
                ) : activeRightTab === "copydown" ? (
                  <Button onClick={() => setCopydownModal(true)}>
                    <Plus className="mr-1 h-4 w-4" /> Add Copydown
                  </Button>
                ) : activeRightTab === "submissionValidation" ? (
                  <Button onClick={() => setAddSubmissionValidationModal(true)}>
                    <Plus className="mr-1 h-4 w-4" /> Add Validation
                  </Button>
                ) : (
                  <div className="flex gap-2">
                    <DropdownMenu modal={false}>
                      <DropdownMenuTrigger asChild>
                        <Button variant="outline" className="font-light">
                          <CiImport className="h-4 w-4 mr-1" /> Import
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent className="w-36" align="end">
                        <DropdownMenuGroup>
                          <DropdownMenuItem
                            onClick={() => handleOpenImportModal("formFields")}
                          >
                            Form Fields
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() =>
                              handleOpenImportModal("dropdownOptions")
                            }
                          >
                            Dropdown Options
                          </DropdownMenuItem>
                        </DropdownMenuGroup>
                      </DropdownMenuContent>
                    </DropdownMenu>
                    <Button onClick={() => setFieldModal(true)}>
                      <Plus className="mr-1 h-4 w-4" /> New Form Field
                    </Button>
                  </div>
                )}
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
            <div
              onDrop={handleDropOnPanel}
              onDragOver={handlePanelDragOver}
              className="flex-1 overflow-y-auto pt-4"
            >
              {filteredSelectedFormFields?.length > 0 ? (
                <div className="space-y-0">
                  {filteredSelectedFormFields.map((fieldInstance) => (
                    <SortableItem
                      key={fieldInstance.id}
                      field={fieldInstance}
                      onSaveTitle={handleSaveSection}
                      handleSaveSubForm={handleSaveSubForm}
                      visibleSectionInputId={visibleSectionInputId}
                      setVisibleSectionInputId={setVisibleSectionInputId}
                      setEditableField={setEditableField}
                      setEditSection={setEditSection}
                      setEditSubForm={setEditSubForm}
                      handleDeleteFormField={handleDeleteFormField}
                      handleDeleteSubForm={handleDeleteSubForm}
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
                  ))}
                </div>
              ) : rightPanelSearchTerm ? (
                <p className="text-sm text-gray-500 px-8">
                  No fields found matching "{rightPanelSearchTerm}".
                </p>
              ) : (
                <div className="text-center py-10 mt-4 mx-8 border-2 border-dashed border-muted/30 rounded-lg">
                  <Move size={48} className="mx-auto text-muted/50 mb-3" />
                  <Paragraph variant="muted">No Fields Selected</Paragraph>
                  <SmallText
                    variant="muted"
                    className="flex items-center justify-center gap-1"
                  >
                    <ListChecks size={14} className="text-muted/50" />
                    Drag and drop fields here from the left panel
                  </SmallText>
                </div>
              )}
            </div>
          )}
          {activeRightTab === "dependencies" && (
            <div className="flex-1 overflow-y-auto">
              <DependencyField
                formId={formData.id || ""}
                formFields={apiFormFields}
                canWrite={canWrite}
              />
            </div>
          )}
          {activeRightTab === "copydown" && (
            <div className="flex-1 overflow-y-auto">
              <CopydownFields
                formId={formData.id || ""}
                formFields={apiFormFields}
                canWrite={canWrite}
              />
            </div>
          )}
          {activeRightTab === "submissionValidation" && (
            <div className="flex-1 overflow-y-auto">
              <SubmissionValidationFields
                formId={formData.id || ""}
                formFields={apiFormFields}
                canWrite={canWrite}
              />
            </div>
          )}
        </div>
      </div>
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
      {editableField && (
        <FieldEditModal
          editableFieldId={editableField?.id}
          setEditableField={setEditableField}
          onSuccess={fetchFormData}
        />
      )}
      {editSection && (
        <SectionEditModal
          editSection={editSection}
          setEditSection={setEditSection}
          onSuccess={fetchFormData}
        />
      )}

      {editSubForm && (
        <SubFormConfig
          isOpen={Boolean(editSubForm)}
          onClose={() => setEditSubForm(null)}
          field={editSubForm}
        />
      )}
      {addDependencyModal && (
        <AddEditDependencyModal
          isOpen={addDependencyModal}
          onClose={() => setAddDependencyModal(false)}
          formFields={apiFormFields}
          formId={formData.id || ""}
        />
      )}
      {copydownModal && (
        <AddEditCopyCopyDown
          isOpen={copydownModal}
          onClose={() => setCopydownModal(false)}
          fields={apiFormFields}
          formId={formData.id || ""}
        />
      )}
      {addSubmissionValidationModal && (
        <AddSubmissionValidationModal
          isOpen={addSubmissionValidationModal}
          onClose={() => setAddSubmissionValidationModal(false)}
          fields={apiFormFields}
          formId={formData.id || ""}
        />
      )}
      {importModalOpen && (
        <ImportModal
          isOpen={importModalOpen}
          onClose={() => setImportModalOpen(false)}
          formId={pageId || ""}
          importType={importType}
          onImportSuccess={async () => {
            setImportModalOpen(false);
            await new Promise((resolve) => setTimeout(resolve, 500));
            await fetchFormData();
          }}
        />
      )}
    </>
  );
};

export default FormDetails;
