import React, {
  useMemo,
  useState,
  useCallback,
  useEffect,
  useImperativeHandle,
  forwardRef,
  useRef,
} from "react";
import { useSelector } from "react-redux";
import { useForm } from "react-hook-form";
import { RootState } from "@/store/store";
import { Field, FieldDF } from "@/data/interfaces/shared.interface";
import { FieldMasterType } from "@/data/enums/shared.enums";
import { FormRendererDF } from "@/components/forms/FormRendererDF";
import { SearchBar } from "@/components/ui/custom/search-bar";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";
import { FiMaximize2 } from "react-icons/fi";
import SubmitButton from "@/components/ui/custom/submit-button";
import { toastApi } from "@/components/toast/ToastProvider";

interface PermissionGroup {
  name: string;
}

interface Permission {
  permission: string;
  group: PermissionGroup;
}

interface OriginalField {
  id: string;
  name: string;
  sequence_order: number;
  validation_rules: any | null;
  field: {
    id: string;
    type: string;
    options?: { id: string; name: string }[];
  } | null;
  permissions: Permission[];
  submittedValue: any | null;
  tooltip?: string;
  form_field_dependency: any;
  form_field_copy_down_to?: any;
  attachments?: any[];
}

interface UpdateFMRProps {
  formFields: OriginalField[];
  caseId: string;
  caseFormMappingId: string;
  onSave: (payload: SaveFormPayload) => Promise<void> | void;
  onInteractionChange?: (hasInteracted: boolean) => void;
  onToggleFullScreen?: () => void;
  isFullScreen?: boolean;
  onRefetchFormFields?: () => Promise<void>;
  caseSystemId?: string;
}

interface SaveFormPayload {
  case_form_mapping_id: string;
  formFields: {
    form_field_id: string;
    rawValue: any;
  }[];
  uploadedFiles?: Record<string, File[]>;
}

export interface UpdateFMRRef {
  saveForm: () => Promise<boolean>;
  resetForm: () => void;
}

const UpdateFMR = forwardRef<UpdateFMRRef, UpdateFMRProps>(
  (
    {
      formFields,
      caseId,
      caseFormMappingId,
      onSave,
      onInteractionChange,
      onToggleFullScreen,
      isFullScreen = false,
      onRefetchFormFields,
      caseSystemId,
    },
    ref
  ) => {
    const user: any | null = useSelector((state: RootState) => state.auth.user);
    const [_isDirty, setIsDirty] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const fieldRefs = useRef<Record<string, HTMLDivElement | null>>({});
    const fileInputRefs = useRef<Record<string, HTMLInputElement | null>>({});
    const [uploadedFiles, setUploadedFiles] = useState<Record<string, File[]>>(
      {}
    );
    const handleSearchChange = useCallback(
      (e: React.ChangeEvent<HTMLInputElement>) => {
        setSearchQuery(e.target.value);
      },
      []
    );

    const handleSearchClear = useCallback(() => {
      setSearchQuery("");
    }, []);

    const filteredFields = useMemo(() => {
      if (!user || !user.groups) return [];
      const userGroupNames = new Set(user.groups.map((g: any) => g.name));

      return formFields
        .filter((field) => field.field !== null)
        .filter((field) =>
          field.permissions.some(
            (p) => userGroupNames.has(p.group.name) && p.permission === "EDIT"
          )
        )
        .filter((field) =>
          field.name.toLowerCase().includes(searchQuery.toLowerCase())
        )
        .sort((a, b) => a.sequence_order - b.sequence_order);
    }, [user, formFields, searchQuery]);

    const initialValues = useMemo(() => {
      const values: Record<string, any> = {};
      filteredFields.forEach((f) => {
        if (f.field?.type.toUpperCase() === FieldMasterType.CHECKBOX_SINGLE) {
          values[f.id] = f.submittedValue === "Yes";
        } else {
          values[f.id] = f.submittedValue ?? "";
        }
      });
      return values;
    }, [filteredFields]);

    const transformedFields: FieldDF[] = useMemo(() => {
      return filteredFields.map((f) => {
        let required = false;
        let parsedValidationRules: any = f.validation_rules;
        if (typeof f.validation_rules === "string") {
          try {
            parsedValidationRules = JSON.parse(f.validation_rules);
          } catch (error) {
            console.error(
              `Error parsing validation_rules for field ${f.id}:`,
              error
            );
            parsedValidationRules = {};
          }
        }
        if (Array.isArray(parsedValidationRules)) {
          required = parsedValidationRules.some(
            (rule: any) =>
              (rule.rule === "required" && rule.value === true) ||
              rule === "required"
          );
        } else if (parsedValidationRules?.required === true) {
          required = true;
        }

        let type: Field["type"] = "text";

        if (f.field?.type) {
          switch (f.field.type.toUpperCase()) {
            case FieldMasterType.TEXT:
              type = "text";
              break;
            case FieldMasterType.TEXT_AREA:
              type = "textarea";
              break;
            case FieldMasterType.DATE:
              type = "date";
              break;
            case FieldMasterType.DROPDOWN_SINGLE:
              type = "select";
              break;
            case FieldMasterType.DROPDOWN_MULTI:
              type = "multiSelect";
              break;
            case FieldMasterType.RADIO:
              type = "radioGroup";
              break;
            case FieldMasterType.CHECKBOX_SINGLE:
              type = "checkbox";
              break;
            case FieldMasterType.CHECKBOX_MULTI:
              type = "checkboxGroup";
              break;
            case FieldMasterType.NUMBER:
              type = "number";
              break;
            case FieldMasterType.EMAIL:
              type = "email";
              break;
            case FieldMasterType.PASSWORD:
              type = "password";
              break;
            case FieldMasterType.FILE_UPLOAD:
              type = FieldMasterType.FILE_UPLOAD;
              break;
            default:
              type = "text";
          }
        }

        let options;
        if (
          f.field?.options &&
          (type === "select" || type === "multiSelect" || type === "radioGroup")
        ) {
          options = f.field.options.map((opt) => ({
            id: opt.id,
            name: opt.name,
            label: opt.name,
            value: opt.id,
          }));
        }
        let defaultValueForField: any =
          f.submittedValue !== null && f.submittedValue !== undefined
            ? f.submittedValue
            : "";
        if (f.field?.type.toUpperCase() === FieldMasterType.CHECKBOX_SINGLE) {
          defaultValueForField = f.submittedValue?.toLowerCase() === "yes";
        }
        const validation: { required?: string | boolean } = {};
        if (required) {
          validation.required = `${f.name || f.id} is required`;
        }
        return {
          id: f.id,
          label: f.name || "",
          name: f.name,
          placeholder: `Enter ${f.name}`,
          required,
          type,
          options,
          gridCols: 4,
          defaultValue: defaultValueForField,
          validation_rules: f.validation_rules,
          tooltip: f.tooltip,
          form_field_dependency: f.form_field_dependency,
          form_field_copy_down_to: f.form_field_copy_down_to,
          attachments: f.attachments || [],
          field_id: f?.id,
        };
      });
    }, [filteredFields]);

    const {
      register,
      control,
      formState: { errors, isDirty: formIsDirty },
      getValues,
      setValue,
      reset,
      trigger,
      watch,
      setError,
      clearErrors,
    } = useForm({
      defaultValues: {
        fields: initialValues,
      },
    });

    const watchedValues = watch();

    useEffect(() => {
      if (Object.keys(initialValues).length > 0) {
        reset({ fields: initialValues });
      }
      setIsDirty(false);
    }, [initialValues, reset]);

    useEffect(() => {
      setIsDirty(formIsDirty);
      if (onInteractionChange) {
        onInteractionChange(formIsDirty);
      }
    }, [formIsDirty, onInteractionChange]);

    const saveForm = useCallback(async () => {
      const fieldNamesToValidate = filteredFields.map(
        (f) => `fields.${f.id}`
      ) as `fields.${string}`[];
      const isValid = await trigger(fieldNamesToValidate);

      if (!isValid) {
        toastApi.error("Please correct the errors to proceed.");
        return false;
      }

      const currentFormValues = getValues();
      const fieldsData = currentFormValues.fields || {};

      const formattedFormFields = Object.keys(fieldsData)
        .filter((fieldId) => {
          const originalField = filteredFields.find((f) => f.id === fieldId);
          if (!originalField) return false;
          if (
            originalField.field?.type.toUpperCase() ===
            FieldMasterType.FILE_UPLOAD
          ) {
            const filesForField = uploadedFiles[fieldId] || [];
            return filesForField.length > 0;
          }

          const initialValue = initialValues[fieldId];
          let currentValue = fieldsData[fieldId];

          if (
            originalField.field?.type.toUpperCase() ===
            FieldMasterType.CHECKBOX_SINGLE
          ) {
            currentValue = currentValue ? "Yes" : "No";
          }
          if (
            originalField.field?.type.toUpperCase() === FieldMasterType.NUMBER
          ) {
            currentValue =
              currentValue !== "" && currentValue !== null
                ? Number(currentValue)
                : null;
          }
          return currentValue !== initialValue;
        })
        .map((fieldId) => {
          const originalField = filteredFields.find((f) => f.id === fieldId);
          let rawValueToSend = fieldsData[fieldId];

          if (
            originalField?.field?.type.toUpperCase() ===
            FieldMasterType.CHECKBOX_SINGLE
          ) {
            rawValueToSend = rawValueToSend ? "Yes" : "No";
          } else if (
            originalField?.field?.type.toUpperCase() === FieldMasterType.NUMBER
          ) {
            rawValueToSend =
              rawValueToSend !== "" && rawValueToSend !== null
                ? Number(rawValueToSend)
                : null;
          } else if (
            originalField?.field?.type.toUpperCase() ===
            FieldMasterType.FILE_UPLOAD
          ) {
            const filesForField = uploadedFiles[fieldId] || [];
            return {
              form_field_id: fieldId,
              rawValue: null,
              filenames: filesForField.map((f) => f.name),
            };
          }

          return {
            form_field_id: fieldId,
            rawValue: rawValueToSend,
          };
        })
        .filter(Boolean);

      if (formattedFormFields.length === 0) {
        toastApi.info("No changes detected.");
        return false;
      }

      const payload: SaveFormPayload = {
        case_form_mapping_id: caseFormMappingId,
        formFields: formattedFormFields,
        uploadedFiles,
      };

      await onSave(payload);
      reset(getValues());
      setIsDirty(false);
      onInteractionChange?.(false);
      return true;
    }, [
      caseFormMappingId,
      getValues,
      onSave,
      reset,
      onInteractionChange,
      filteredFields,
      initialValues,
      uploadedFiles,
    ]);

    const resetForm = useCallback(() => {
      reset({ fields: initialValues });
      setIsDirty(false);
      if (onInteractionChange) {
        onInteractionChange(false);
      }
    }, [initialValues, reset, onInteractionChange]);

    useImperativeHandle(ref, () => ({
      saveForm,
      resetForm,
    }));
    const handleAttachmentDeleted = async (
      fieldId: string,
      attachmentId: string
    ) => {
      setUploadedFiles((prev) => {
        const updated = { ...prev };
        if (updated[fieldId]) {
          updated[fieldId] = updated[fieldId].filter(
            (file) => file.name !== attachmentId
          );
        }
        return updated;
      });
      await onRefetchFormFields?.();
    };

    const formRendererProps = {
      fields: transformedFields,
      register,
      control,
      errors,
      getValues,
      setValue,
      watchedValues,
      truncate: true,
      fieldRefs,
      uploadedFiles,
      setUploadedFiles,
      handleAttachmentDeleted,
      fileInputRefs,
      caseId,
      setError,
      clearErrors,
      caseSystemId: caseSystemId,
    };

    return (
      <div className="h-full flex flex-col">
        <div className="border-b px-4 py-4 flex items-center justify-between gap-4">
          <SearchBar
            value={searchQuery}
            onChange={handleSearchChange}
            onClear={handleSearchClear}
            placeholder="Search fields..."
            className="flex-grow"
          />
          <div className="flex items-center gap-2 hidden">
            {isFullScreen && (
              <SubmitButton onClick={saveForm}>Submit</SubmitButton>
            )}{" "}
            {!isFullScreen && (
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      onClick={onToggleFullScreen}
                      size="icon"
                    >
                      <FiMaximize2
                        size={16}
                        className="text-muted-foreground"
                      />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Full Screen</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            )}
          </div>
        </div>
        <div className="flex-1 overflow-y-auto p-4">
          <FormRendererDF {...formRendererProps} />
        </div>
      </div>
    );
  }
);

UpdateFMR.displayName = "UpdateFMR";

export default UpdateFMR;
