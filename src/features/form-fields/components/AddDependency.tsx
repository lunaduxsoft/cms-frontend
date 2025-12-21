import React, { useState, useEffect } from "react";
import { Plus, Calendar as CalendarIcon } from "lucide-react";
import { format } from "date-fns";
import SheetModal from "@/components/ui/custom/sheet-modal";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import SearchSelect from "@/components/ui/custom/search-select";
import DeleteButton from "@/components/ui/custom/delete-button";
import DependencyFormSkeleton from "@/components/ui/skeleton/DependencyFieldSkeleton";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { FormFieldDependencyOperator } from "@/data/enums/form-fields.enums";
import { cn } from "@/lib/utils";
import {
  useAddDependencyMutation,
  useGetDependencyByIdQuery,
  useUpdateDependencyMutation,
} from "@/store/workspace_settings/form-fields/dependencyApiSlice";
import { toastApi } from "@/components/toast/ToastProvider";

interface ApiFieldOption {
  id: string;
  name: string;
}

export interface ApiField {
  id: string;
  name: string;
  field: {
    name: string;
    type: string;
    options: ApiFieldOption[];
  };
}

interface Props {
  isOpen: boolean;
  onClose: () => void;
  formFields: ApiField[];
  formId: string;
  dependencyId?: string | null;
}

const AddEditDependencyModal: React.FC<Props> = ({
  isOpen,
  onClose,
  formFields,
  formId,
  dependencyId,
}) => {
  const [controlFieldId, setControlFieldId] = useState<string>("");
  const [dependentFieldId, setDependentFieldId] = useState<string>("");
  const [triggerOperator, setTriggerOperator] = useState<string>("");
  const [triggerValues, setTriggerValues] = useState<any[]>([]);
  const [isMandatory, setIsMandatory] = useState<boolean>(false);
  const [isSetValue, setIsSetValue] = useState<boolean>(false);
  const [dependentFieldValue, setDependentFieldValue] = useState<any>(null);
  const [popoverOpen, setPopoverOpen] = useState(false);
  const [controlPopoverOpen, setControlPopoverOpen] = useState(false);

  const isEditMode = Boolean(dependencyId);

  const { data: existingDependencyRes, isLoading: isFetchingDependency } =
    useGetDependencyByIdQuery({ id: dependencyId! }, { skip: !isEditMode });

  const [addDependency, { isLoading: isAddingDependency }] =
    useAddDependencyMutation();
  const [updateDependency, { isLoading: isUpdatingDependency }] =
    useUpdateDependencyMutation();

  const isSaving = isAddingDependency || isUpdatingDependency;

  const controlField = formFields.find((f) => f.id === controlFieldId);
  const dependentField = formFields.find((f) => f.id === dependentFieldId);

  const resetForm = () => {
    setControlFieldId("");
    setDependentFieldId("");
    setTriggerOperator("");
    setTriggerValues([]);
    setIsMandatory(false);
    setIsSetValue(false);
    setDependentFieldValue(null);
  };

  useEffect(() => {
    const existingDependencyData = existingDependencyRes?.data;
    if (isEditMode && existingDependencyData) {
      const {
        control_field_id,
        dependent_field_id,
        trigger_operator,
        trigger_value,
        is_mandatory,
        set_value,
      } = existingDependencyData;

      setControlFieldId(control_field_id || "");
      setDependentFieldId(dependent_field_id || "");
      setTriggerOperator(trigger_operator || "");
      setIsMandatory(is_mandatory || false);

      const controlFieldForEdit = formFields.find(
        (f) => f.id === control_field_id
      );
      if (controlFieldForEdit?.field.type === "DATE") {
        setTriggerValues(
          (trigger_value || []).map((d: string) => (d ? new Date(d) : ""))
        );
      } else {
        setTriggerValues(trigger_value || []);
      }

      if (set_value && set_value.length > 0) {
        setIsSetValue(true);
        const dependentFieldForEdit = formFields.find(
          (f) => f.id === dependent_field_id
        );
        if (dependentFieldForEdit) {
          const dependentType = dependentFieldForEdit.field.type;
          if (dependentType === "DROPDOWN MULTI") {
            setDependentFieldValue(set_value);
          } else if (dependentType === "DATE") {
            setDependentFieldValue(
              set_value[0] ? new Date(set_value[0]) : null
            );
          } else {
            setDependentFieldValue(set_value[0]);
          }
        }
      } else {
        setIsSetValue(false);
        setDependentFieldValue(null);
      }
    } else if (!isEditMode) {
      resetForm();
    }
  }, [existingDependencyRes, isEditMode, formFields]);

  const handleClose = () => {
    onClose();
  };

  const addEmptyTriggerValueInput = () =>
    setTriggerValues((prev) => [...prev, ""]);
  const handleRemoveTriggerValue = (indexToRemove: number) =>
    setTriggerValues((prev) => prev.filter((_, i) => i !== indexToRemove));
  const handleTriggerValueChange = (index: number, value: any) =>
    setTriggerValues((prev) => prev.map((v, i) => (i === index ? value : v)));

  const onSubmit = async () => {
    if (!controlFieldId || !dependentFieldId || !triggerOperator) {
      toastApi.error(
        "Please fill out Control Field, Dependent Field, and Trigger Condition."
      );
      return;
    }

    const filteredTriggerValues = triggerValues
      .filter((value) => value && String(value).trim() !== "")
      .map((v) => (v instanceof Date ? format(v, "yyyy-MM-dd") : v));

    if (filteredTriggerValues.length === 0) {
      toastApi.error("Trigger Values are required for the selected condition.");
      return;
    }
    if (controlFieldId === dependentFieldId) {
      toastApi.error("Control and Dependent fields cannot be the same.");
      return;
    }

    let setValuePayload: any[];
    if (isSetValue && dependentFieldValue) {
      if (dependentFieldValue instanceof Date) {
        setValuePayload = [format(dependentFieldValue, "yyyy-MM-dd")];
      } else if (Array.isArray(dependentFieldValue)) {
        setValuePayload = dependentFieldValue;
      } else if (String(dependentFieldValue).trim() !== "") {
        setValuePayload = [String(dependentFieldValue)];
      } else {
        setValuePayload = [];
      }
    } else {
      setValuePayload = [];
    }

    const payload = {
      form_id: formId,
      control_field_id: controlFieldId,
      dependent_field_id: dependentFieldId,
      trigger_operator: triggerOperator,
      trigger_value: filteredTriggerValues,
      is_mandatory: isMandatory,
      set_value: setValuePayload,
    };

    try {
      let response;
      if (isEditMode) {
        const { form_id, ...updatePayload } = payload;
        response = await updateDependency({
          id: dependencyId!,
          data: updatePayload,
        }).unwrap();
      } else {
        response = await addDependency(payload).unwrap();
      }
      if (response.statusCode === 200 || response.statusCode === 201) {
        toastApi.success(
          response.message ||
            `Dependency ${isEditMode ? "updated" : "added"} successfully!`
        );
        handleClose();
      } else {
        toastApi.error(
          response.message ||
            `Failed to ${isEditMode ? "update" : "add"} dependency.`
        );
      }
    } catch (error: any) {
      console.error(
        `Error ${isEditMode ? "updating" : "creating"} dependency:`,
        error
      );
      toastApi.error(error?.data?.message || `An unexpected error occurred.`);
    }
  };

  const operatorOptions = Object.entries(FormFieldDependencyOperator).map(
    ([key, value]) => ({ id: value, name: key.replace(/_/g, " ") })
  );

  const renderDependentValueInput = () => {
    if (!isSetValue || !dependentField) {
      return null;
    }

    let inputComponent = null;
    switch (dependentField.field.type) {
      case "TEXT":
        inputComponent = (
          <Input
            value={dependentFieldValue || ""}
            onChange={(e) => setDependentFieldValue(e.target.value)}
            placeholder="Enter text value"
          />
        );
        break;
      case "NUMBER":
        inputComponent = (
          <Input
            type="number"
            value={dependentFieldValue || ""}
            onChange={(e) => {
              const filteredValue = e.target.value.replace(/[^0-9]/g, "");
              setDependentFieldValue(filteredValue);
            }}
            placeholder="Enter non-numeric, non-space characters"
          />
        );
        break;
      case "TEXT AREA":
        inputComponent = (
          <Textarea
            value={dependentFieldValue || ""}
            onChange={(e) => setDependentFieldValue(e.target.value)}
            placeholder="Enter text"
          />
        );
        break;
      case "DATE":
        inputComponent = (
          <Popover open={popoverOpen} onOpenChange={setPopoverOpen}>
            <PopoverTrigger asChild>
              <Button
                variant={"outline"}
                className={cn(
                  "w-full justify-start text-left font-normal",
                  !dependentFieldValue && "text-muted-foreground"
                )}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {dependentFieldValue ? (
                  format(dependentFieldValue, "PPP")
                ) : (
                  <span>Pick a date</span>
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0">
              <Calendar
                mode="single"
                selected={dependentFieldValue}
                onSelect={() => {
                  setDependentFieldValue;
                  setPopoverOpen(false);
                }}
                initialFocus
              />
            </PopoverContent>
          </Popover>
        );
        break;
      case "DROPDOWN SINGLE":
        inputComponent = (
          <SearchSelect
            value={dependentFieldValue || ""}
            onValueChange={setDependentFieldValue}
            placeholder="Select an option"
            options={dependentField.field.options || []}
            className="truncate"
          />
        );
        break;
      case "DROPDOWN MULTI":
        inputComponent = (
          <div className="space-y-2 rounded-md border p-2">
            {(dependentField.field.options || []).map((option) => (
              <div key={option.id} className="flex items-center space-x-2">
                <Checkbox
                  id={`dep-opt-${option.id}`}
                  checked={(dependentFieldValue || []).includes(option.id)}
                  onCheckedChange={(checked) => {
                    const current = dependentFieldValue || [];
                    const newValues = checked
                      ? [...current, option.id]
                      : current.filter((id: any) => id !== option.id);
                    setDependentFieldValue(newValues);
                  }}
                />
                <Label htmlFor={`dep-opt-${option.id}`} className="font-normal">
                  {option.name}
                </Label>
              </div>
            ))}
          </div>
        );
        break;
      default:
        return null;
    }

    return (
      <div className="mt-4">
        <Label>Set Value</Label>
        <div className="mt-1">{inputComponent}</div>
      </div>
    );
  };

  const renderTriggerValueInputs = () => {
    const isControlDropdown = controlField?.field?.type === "DROPDOWN SINGLE";
    const isControlDate = controlField?.field?.type === "DATE";
    const isControlNumber = controlField?.field?.type === "NUMBER";
    const isControlTextArea = controlField?.field?.type === "TEXT AREA";
    const isControlRadio = controlField?.field?.type === "RADIO";

    return (
      <div>
        <Label>
          Trigger Value <span className="text-red-500">*</span>
        </Label>
        <div className="space-y-2 mt-1">
          {(triggerValues || []).map((value, index) => (
            <div key={index} className="flex items-center gap-2">
              <div className="flex-1 min-w-0">
                {isControlRadio ? (
                  <SearchSelect
                    value={value}
                    onValueChange={(newValue) =>
                      handleTriggerValueChange(index, newValue as string)
                    }
                    options={controlField!.field.options || []}
                    placeholder={`Select Option ${index + 1}`}
                    className="truncate"
                    search={false}
                  />
                ) : isControlDropdown ? (
                  <SearchSelect
                    value={value}
                    onValueChange={(newValue) =>
                      handleTriggerValueChange(index, newValue as string)
                    }
                    options={controlField!.field.options || []}
                    placeholder={`Select Option ${index + 1}`}
                    className="truncate"
                    search={true}
                  />
                ) : isControlDate ? (
                  <Popover
                    open={controlPopoverOpen}
                    onOpenChange={setControlPopoverOpen}
                  >
                    <PopoverTrigger asChild>
                      <Button
                        variant={"outline"}
                        className={cn(
                          "w-full justify-start text-left font-normal",
                          !value && "text-muted-foreground"
                        )}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {value ? (
                          format(value, "PPP")
                        ) : (
                          <span>Pick a date</span>
                        )}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar
                        mode="single"
                        selected={value}
                        captionLayout="dropdown"
                        onSelect={(date) => {
                          handleTriggerValueChange(index, date);
                          setControlPopoverOpen(false);
                        }}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                ) : isControlNumber ? (
                  <Input
                    type="text"
                    value={value}
                    onChange={(e) => {
                      const filteredValue = e.target.value.replace(
                        /[^0-9]/g,
                        ""
                      );
                      handleTriggerValueChange(index, filteredValue);
                    }}
                    placeholder={`Value ${index + 1} (numbers only)`}
                  />
                ) : isControlTextArea ? (
                  <Textarea
                    value={value}
                    onChange={(e) =>
                      handleTriggerValueChange(index, e.target.value)
                    }
                    placeholder={`Value ${index + 1}`}
                    rows={1}
                  />
                ) : (
                  <Input
                    value={value}
                    onChange={(e) =>
                      handleTriggerValueChange(index, e.target.value)
                    }
                    placeholder={`Value ${index + 1}`}
                  />
                )}
              </div>
              <DeleteButton
                onClick={() => handleRemoveTriggerValue(index)}
                variant="remove"
              />
            </div>
          ))}
          <Button
            variant="link"
            size="sm"
            onClick={addEmptyTriggerValueInput}
            type="button"
            className="p-0 text-sm"
          >
            <Plus className="mr-2 h-4 w-4" /> Add Value
          </Button>
        </div>
      </div>
    );
  };

  return (
    <SheetModal
      title={isEditMode ? "Edit Field Dependency" : "Add Field Dependency"}
      isOpen={isOpen}
      onClose={handleClose}
      onSave={onSubmit}
      saveText={isSaving ? "Saving..." : isEditMode ? "Save Changes" : "Submit"}
      isSaving={isSaving}
      maxWidth="max-w-4xl"
    >
      <div className="p-6">
        {isFetchingDependency ? (
          <DependencyFormSkeleton />
        ) : (
          <div className="flex flex-col md:flex-row gap-6">
            <div className="space-y-6 border-r-0 md:border-r md:pr-10 md:w-1/2">
              <div className="grid">
                <Label htmlFor="control-field">
                  Controlling Field <span className="text-red-500">*</span>
                </Label>
                <div className="flex-1 min-w-0">
                  <SearchSelect
                    value={controlFieldId}
                    onValueChange={(v) => setControlFieldId(v as string)}
                    placeholder="Select a control field"
                    options={formFields}
                    className="truncate"
                    search={true}
                  />
                </div>
                {controlField && (
                  <p className="text-xs text-muted capitalize mt-1">
                    Field Type:{" "}
                    {controlField.field.type.toLowerCase().replace(/_/g, " ")}
                  </p>
                )}
              </div>
              {controlFieldId && (
                <>
                  <div className="grid">
                    <Label htmlFor="trigger-operator">
                      Trigger Condition <span className="text-red-500">*</span>
                    </Label>
                    <SearchSelect
                      value={triggerOperator}
                      onValueChange={(v) => setTriggerOperator(v as string)}
                      placeholder="Select a condition"
                      options={operatorOptions}
                    />
                  </div>
                  {triggerOperator && renderTriggerValueInputs()}
                </>
              )}
            </div>
            <div className="md:w-1/2 space-y-6">
              <div className="grid">
                <Label htmlFor="dependent-field">
                  Dependent Field <span className="text-red-500">*</span>
                </Label>
                <div className="flex-1 min-w-0">
                  <SearchSelect
                    value={dependentFieldId}
                    onValueChange={(v) => setDependentFieldId(v as string)}
                    placeholder="Select a dependent field"
                    options={formFields.filter((f) => f.id !== controlFieldId)}
                    disabled={!controlFieldId}
                    className="truncate"
                    search={true}
                  />
                </div>
                {dependentField && (
                  <p className="text-xs text-muted capitalize mt-1">
                    Field Type:{" "}
                    {dependentField.field.type.toLowerCase().replace(/_/g, " ")}
                  </p>
                )}
              </div>
              {dependentField && (
                <div className="space-y-2 mt-4">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="is-mandatory"
                      checked={isMandatory}
                      onCheckedChange={(c) => setIsMandatory(Boolean(c))}
                    />
                    <Label htmlFor="is-mandatory" className="font-normal">
                      Is Mandatory
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="set-value"
                      checked={isSetValue}
                      onCheckedChange={(c) => setIsSetValue(Boolean(c))}
                    />
                    <Label htmlFor="set-value" className="font-normal">
                      Set Value
                    </Label>
                  </div>
                  {renderDependentValueInput()}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </SheetModal>
  );
};

export default AddEditDependencyModal;
