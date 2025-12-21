import React, { useEffect, useState } from "react";
import SheetModal from "@/components/ui/custom/sheet-modal";
import SearchSelect from "@/components/ui/custom/search-select";
import { StopType } from "@/data/enums/form-fields.enums";
import FieldLabel from "@/components/ui/custom/field-label";
import {
  useAddSubmissionValidationMutation,
  useGetSubmissionValidationByIdQuery,
  useUpdateSubmissionValidationMutation,
} from "@/store/workspace_settings/form-fields/submissionValidationApiSlice";
import { Input } from "@/components/ui/input-sanitize";
import { Textarea } from "@/components/ui/textarea-sanitize";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { CalendarIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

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
  fields: ApiField[];
  formId: string;
  submissionValidationId?: string | null;
}

const operatorMap: Record<string, string[]> = {
  TEXT: ["EQUALS", "NOT_EQUALS", "CONTAINS"],
  "TEXT AREA": ["CONTAINS"],
  NUMBER: ["EQUALS", "LESS_THAN", "GREATER_THAN"],
  DATE: ["EQUALS", "BEFORE", "AFTER"],
  "DROPDOWN SINGLE": ["EQUALS", "NOT_EQUALS"],
  RADIO: ["EQUALS", "NOT_EQUALS"],
};

const AddSubmissionValidationModal: React.FC<Props> = ({
  isOpen,
  onClose,
  fields,
  formId,
  submissionValidationId,
}) => {
  const [fieldId, setFieldId] = useState("");
  const [triggerOperator, setTriggerOperator] = useState("");
  const [triggerValues, setTriggerValues] = useState<any[]>([]);
  const [stopType, setStopType] = useState<StopType>(StopType.SOFT_STOP);
  const [controlPopoverOpen, setControlPopoverOpen] = useState(false);

  const formFields = fields.filter((f) =>
    [
      "DATE",
      "TEXT",
      "TEXT AREA",
      "NUMBER",
      "DROPDOWN SINGLE",
      "RADIO",
    ].includes(f.field?.type)
  );

  const isEditMode = Boolean(submissionValidationId);

  const { data: existingData } = useGetSubmissionValidationByIdQuery(
    { id: submissionValidationId! },
    { skip: !isEditMode }
  );

  const [addSubmissionValidation, { isLoading: isAdding }] =
    useAddSubmissionValidationMutation();

  const [updateSubmissionValidation, { isLoading: isUpdating }] =
    useUpdateSubmissionValidationMutation();

  const selectedField = fields.find((f) => f.id === fieldId) || null;
  const fieldType = selectedField?.field?.type;

  const operatorOptions = (fieldType ? operatorMap[fieldType] || [] : []).map(
    (op) => ({
      id: op,
      name: op.replace(/_/g, " "),
    })
  );

  useEffect(() => {
    if (isEditMode && existingData?.data) {
      const d = existingData.data;
      setFieldId(d.form_field_id);
      setTriggerOperator(d.trigger_operator);
      setTriggerValues(d.trigger_value || []);
      setStopType(d.stop_type);
    }
  }, [existingData]);

  const renderTriggerInputs = () => {
    if (!selectedField || !triggerOperator) return null;

    const isDropdown = fieldType === "DROPDOWN SINGLE";
    const isRadio = fieldType === "RADIO";
    const isDate = fieldType === "DATE";
    const isNumber = fieldType === "NUMBER";
    const isTextArea = fieldType === "TEXT AREA";

    const val = triggerValues[0] ?? "";

    return (
      <div className="flex flex-col">
        <FieldLabel showStar>Trigger Value</FieldLabel>

        <div className="flex items-center gap-2">
          <div className="flex-1">
            {isDropdown || isRadio ? (
              <SearchSelect
                value={val}
                onValueChange={(v) => setTriggerValues([v])}
                options={selectedField.field.options}
                placeholder="Select value"
                search
              />
            ) : isDate ? (
              <Popover
                open={controlPopoverOpen}
                onOpenChange={setControlPopoverOpen}
              >
                <PopoverTrigger asChild>
                  <Button variant="outline" className="w-full justify-start">
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {val ? format(val, "PPP") : "Pick a date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="p-0">
                  <Calendar
                    mode="single"
                    selected={val}
                    onSelect={(d) => {
                      setTriggerValues([d]);
                      setControlPopoverOpen(false);
                    }}
                  />
                </PopoverContent>
              </Popover>
            ) : isNumber ? (
              <Input
                value={val}
                onChange={(e) =>
                  setTriggerValues([e.target.value.replace(/[^0-9]/g, "")])
                }
              />
            ) : isTextArea ? (
              <Textarea
                value={val}
                onChange={(e) => setTriggerValues([e.target.value])}
              />
            ) : (
              <Input
                value={val}
                onChange={(e) => setTriggerValues([e.target.value])}
              />
            )}
          </div>
        </div>
      </div>
    );
  };

  const resetForm = () => {
    setFieldId("");
    setTriggerOperator("");
    setTriggerValues([]);
    setStopType(StopType.SOFT_STOP);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const onSubmit = async () => {
    if (!fieldId || !triggerOperator || triggerValues.length === 0) return;

    const payload = {
      form_id: formId,
      form_field_id: fieldId,
      trigger_operator: triggerOperator,
      trigger_value: triggerValues,
      stop_type: stopType,
    };

    try {
      if (isEditMode) {
        await updateSubmissionValidation({
          id: submissionValidationId!,
          data: payload,
        }).unwrap();
      } else {
        await addSubmissionValidation(payload).unwrap();
      }
      handleClose();
    } catch {}
  };

  return (
    <SheetModal
      title={
        isEditMode ? "Edit Submission Validation" : "Add Submission Validation"
      }
      isOpen={isOpen}
      onClose={handleClose}
      onSave={onSubmit}
      saveText={isEditMode ? "Save Changes" : "Submit"}
      isSaving={isAdding || isUpdating}
    >
      <div className="p-6 flex flex-col gap-4">
        <div>
          <FieldLabel showStar>Field</FieldLabel>
          <SearchSelect
            value={fieldId}
            onValueChange={(v) => {
              setFieldId(v as string);
              setTriggerOperator("");
              setTriggerValues([]);
            }}
            placeholder="Select field"
            options={formFields.map((f) => ({ id: f.id, name: f.name }))}
            search
          />
        </div>

        {fieldId && (
          <div>
            <FieldLabel showStar>Trigger Operator</FieldLabel>
            <SearchSelect
              value={triggerOperator}
              onValueChange={(v) => {
                setTriggerOperator(v as string);
                setTriggerValues([]);
              }}
              placeholder="Select operator"
              options={operatorOptions}
              search
            />
          </div>
        )}

        {fieldId && triggerOperator && renderTriggerInputs()}

        {fieldId && triggerOperator && (
          <RadioGroup
            value={stopType}
            onValueChange={(v) => setStopType(v as StopType)}
          >
            <Label>Stop Type</Label>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <RadioGroupItem value={StopType.SOFT_STOP} id="soft_stop" />
                <Label htmlFor="soft_stop">Soft Stop</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value={StopType.HARD_STOP} id="hard_stop" />
                <Label htmlFor="hard_stop">Hard Stop</Label>
              </div>
            </div>
          </RadioGroup>
        )}
      </div>
    </SheetModal>
  );
};

export default AddSubmissionValidationModal;
