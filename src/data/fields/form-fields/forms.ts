import { FormEntryType } from "@/data/enums/shared.enums";
import { Field } from "@/data/interfaces/shared.interface";

const getFieldTypeOptions = (types?: { name: string; id: string }[]) => {
  if (!Array.isArray(types) || types.length === 0) return [];

  return types.map((type) => ({
    id: type.id,
    label: type.name,
    value: type.id,
  }));
};

export const formsFields = (types: { name: string; id: string }[]): Field[] => {
  const fieldTypeOptions = getFieldTypeOptions(types);

  return [
    {
      name: "name",
      label: "Name",
      placeholder: "Enter Form Name",
      type: "text",
      gridCols: 4,
      required: true,
      maxLength: 50,
      validate: (value: string) => {
        if (value && value.length < 3) {
          return "Form name must be at least 3 characters long";
        }
        return null;
      },
    },
    {
      name: "description",
      label: "Description",
      placeholder: "Enter Form Description",
      type: "textarea",
      gridCols: 4,
      required: false,
      maxLength: 200,
    },
    {
      name: "form_type_ids",
      label: "Form Type",
      placeholder: "Select Form Type",
      type: "select",
      options: fieldTypeOptions,
      search: false,
      gridCols: 4,
      required: true,
      maxLength: 200,
    },
    {
      name: "form_entry_type",
      label: "Form Entry Type",
      placeholder: "Select Form Entry Type",
      type: "select",
      options: [
        {
          id: FormEntryType.SINGLE,
          label: "Single",
          name: "Single",
          value: FormEntryType.SINGLE,
        },
        {
          id: FormEntryType.MULTIPLE,
          label: "Multiple",
          name: "Multiple",
          value: FormEntryType.MULTIPLE,
        },
      ],
      search: false,
      gridCols: 4,
      required: true,
      maxLength: 200,
    },
  ];
};

export const formsUpdateFields = (
  types: { name: string; id: string }[]
): Field[] => {
  const fieldTypeOptions = getFieldTypeOptions(types);

  return [
    {
      name: "name",
      label: "Name",
      placeholder: "Enter Form Name",
      type: "text",
      gridCols: 4,
      required: true,
      maxLength: 50,
      validate: (value: string) => {
        if (value && value.length < 3) {
          return "Form name must be at least 3 characters long";
        }
        return null;
      },
    },
    {
      name: "description",
      label: "Description",
      placeholder: "Enter Form Description",
      type: "textarea",
      gridCols: 4,
      required: false,
      maxLength: 200,
    },
    {
      name: "form_type_ids",
      label: "Form Type",
      placeholder: "Select Form Type",
      type: "select",
      options: fieldTypeOptions,
      search: false,
      gridCols: 4,
      required: true,
      maxLength: 200,
    },
    {
      name: "form_entry_type",
      label: "Form Entry Type",
      placeholder: "Select Form Entry Type",
      type: "select",
      options: [
        {
          id: FormEntryType.SINGLE,
          label: "Single",
          name: "Single",
          value: FormEntryType.SINGLE,
        },
        {
          id: FormEntryType.MULTIPLE,
          label: "Multiple",
          name: "Multiple",
          value: FormEntryType.MULTIPLE,
        },
      ],
      search: false,
      gridCols: 4,
      required: true,
      maxLength: 200,
    },
  ];
};
