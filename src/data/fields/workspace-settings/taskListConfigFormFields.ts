import { Field } from "@/data/interfaces/shared.interface";

export const taskListConfigFormFields = (
  formTypes: { id: string; label: string; value: string }[],
  formNames: { id: string; label: string; value: string }[],
  groups: { id: string; label: string; value: string }[]
): Field[] => [
  {
    name: "name",
    label: "Name",
    placeholder: "Enter name",
    type: "text",
    gridCols: 4,
    required: true,
    maxLength: 50,
    validate: (value: string) => {
      if (!value?.trim()) return "Name is required";
      if (value.length < 3) return "Name must be at least 3 characters long";
      return null;
    },
  },
  {
    name: "description",
    label: "Description",
    placeholder: "Enter description",
    type: "textarea",
    gridCols: 4,
    required: false,
    maxLength: 200,
  },
  {
    name: "form_type_id",
    label: "Form Type",
    placeholder: "Select form type",
    type: "select",
    gridCols: 4,
    required: true,
    options: formTypes,
    search: true,
  },
  {
    name: "form_id",
    label: "Form",
    placeholder: "Select form name",
    type: "select",
    gridCols: 4,
    required: true,
    options: formNames,
    search: true,
  },
  {
    name: "group_id",
    label: "Group",
    placeholder: "Select group",
    type: "select",
    gridCols: 4,
    required: true,
    options: groups,
    search: true,
  },
];
