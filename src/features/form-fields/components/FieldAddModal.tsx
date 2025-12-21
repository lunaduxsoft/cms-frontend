import SheetModal from "@/components/ui/custom/sheet-modal";
import { fieldsMaster } from "@/data/fields/masterlist/field";
import { AppDispatch, RootState } from "@/store/store";
import { addMasterData } from "@/store/workspace_settings/customisation/masterListSlice";
import React, { useMemo, useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { useDispatch, useSelector } from "react-redux";
import { OptionsInput } from "./OptionsInput";
import { dropdownInputs } from "@/data/enums/shared.enums";
import { FormRenderer } from "@/components/forms/FormRenderer";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { handleError } from "@/utils/shared.utils";
import { toastApi } from "@/components/toast/ToastProvider";
import { FormFieldType } from "@/data/enums/form-fields.enums";

export type FieldProperties = {
  isMandatory: boolean;
  disable: boolean;
  enableQuickAdd: boolean;
  isInternalFormField: boolean;
};

interface FieldAddModalProps {
  isOpen: boolean;
  onClose: () => void;
  onFieldCreateSuccess: (
    id: string,
    name: string,
    sequence?: number,
    properties?: FieldProperties,
    form_field_type?: FormFieldType
  ) => void;
}

interface FieldFormData {
  name: string;
  type: string;
  options: string[];
  isMandatory: boolean;
  disable: boolean;
  enableQuickAdd: boolean;
  isInternalFormField: boolean;
}

const FieldAddModal: React.FC<FieldAddModalProps> = ({
  isOpen,
  onClose,
  onFieldCreateSuccess,
}) => {
  const dispatch = useDispatch<AppDispatch>();
  const allMasterFields = useSelector(
    (state: RootState) => state.masterList.data.Fields
  );

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors, isSubmitting },
    getValues,
    setValue,
    watch,
  } = useForm<FieldFormData>({
    defaultValues: {
      name: "",
      type: "",
      options: [],
      isMandatory: false,
      disable: false,
      enableQuickAdd: false,
      isInternalFormField: false,
    },
  });

  const watchedFieldType = watch("type");

  const computedFields = useMemo<any[]>(() => {
    return fieldsMaster
      .filter(
        (field) => field.name !== "options" && field.name !== "rawOptions"
      )
      .map((field) => {
        if (field.name === "type") {
          return {
            ...field,
            validation: { required: "Field type is required" },
          };
        }
        return field;
      });
  }, []);

  const shouldShowOptions =
    watchedFieldType && dropdownInputs.includes(watchedFieldType);

  useEffect(() => {
    if (!shouldShowOptions) {
      setValue("options", [], { shouldValidate: false, shouldDirty: false });
    }
  }, [shouldShowOptions, setValue]);

  const addCustomField = async (data: FieldFormData) => {
    const validationErrors: string[] = [];
    const isDuplicate = allMasterFields.some(
      (field: any) => field.name.toLowerCase() === data.name?.toLowerCase()
    );
    if (!data.type) {
      toastApi.warning("Please Select Type");
      return;
    }
    if (isDuplicate) {
      validationErrors.push("A Field with this name already exists");
    }

    if (validationErrors.length > 0) {
      toastApi.error(validationErrors.join("\n"));
      return;
    }

    try {
      const formattedData: any = {
        name: data.name.trim(),
        type: data.type.trim(),
        ...(data.options &&
          data.options.length > 0 && { options: data.options.filter(Boolean) }),
      };

      const response = await dispatch(
        addMasterData({ key: "Fields", payload: formattedData })
      ).unwrap();

      const newFieldId = response.data?.field_id;
      const newFieldName = response.data?.field_name;
      if (newFieldId && newFieldName) {
        toastApi.success(
          response.message || `Field "${newFieldName}" created successfully.`
        );
        const properties: FieldProperties = {
          isMandatory: data.isMandatory,
          disable: data.disable,
          enableQuickAdd: data.enableQuickAdd,
          isInternalFormField: data.isInternalFormField,
        };
        onFieldCreateSuccess(
          newFieldId,
          newFieldName,
          undefined,
          properties,
          FormFieldType.FIELD
        );
        reset();
        onClose();
      }
    } catch (err: any) {
      handleError(err);
    }
  };

  return (
    <SheetModal
      title="Add New Field"
      isOpen={isOpen}
      onClose={() => {
        if (!isSubmitting) {
          onClose();
          reset();
        }
      }}
      onSave={handleSubmit(addCustomField)}
      isSaving={isSubmitting}
    >
      <div className="p-4 space-y-4 h-[81vh] overflow-y-auto">
        <FormRenderer
          fields={computedFields}
          register={register}
          control={control}
          errors={errors}
          getValues={getValues}
        />

        <div className="space-y-3 rounded-md border p-4">
          <Controller
            name="isMandatory"
            control={control}
            render={({ field }) => (
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="isMandatory"
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
                <Label
                  htmlFor="isMandatory"
                  className="cursor-pointer font-normal"
                >
                  Mandatory
                </Label>
              </div>
            )}
          />
          <Controller
            name="disable"
            control={control}
            render={({ field }) => (
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="disable"
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
                <Label htmlFor="disable" className="cursor-pointer font-normal">
                  Disable
                </Label>
              </div>
            )}
          />
          <Controller
            name="enableQuickAdd"
            control={control}
            render={({ field }) => (
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="enableQuickAdd"
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
                <Label
                  htmlFor="enableQuickAdd"
                  className="cursor-pointer font-normal"
                >
                  Enable in Quick Add
                </Label>
              </div>
            )}
          />
          <Controller
            name="isInternalFormField"
            control={control}
            render={({ field }) => (
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="isInternalFormField"
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
                <Label
                  htmlFor="isInternalFormField"
                  className="cursor-pointer font-normal"
                >
                  Internal Form Field
                </Label>
              </div>
            )}
          />
        </div>

        {shouldShowOptions && (
          <Controller
            name="options"
            control={control}
            rules={{
              validate: (value: string[] | undefined | null) => {
                if (!value || value.length === 0) {
                  return "Options are required for this field type.";
                }
                if (value.length < 2) {
                  return "Please provide at least two options.";
                }
                if (value.some((opt) => !opt?.trim())) {
                  return "All options must have a non-empty value.";
                }
                return true;
              },
            }}
            render={({ field, fieldState: { error } }) => (
              <OptionsInput
                name={field.name}
                setValue={setValue}
                getValues={getValues}
                error={error}
                required={true}
                label="Field Options"
              />
            )}
          />
        )}
      </div>
    </SheetModal>
  );
};

export default FieldAddModal;
