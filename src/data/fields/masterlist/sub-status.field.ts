import { Field } from "@/data/interfaces/shared.interface";

export const subStatusFields = (caseStatusOptions: any[]): Field[] => [
  {
    name: "case_status_id",
    label: "Case Stage",
    placeholder: "Select Case Stage",
    type: "select",
    options: caseStatusOptions,
    gridCols: 4,
    search: true,
    required: true,
  },
  {
    name: "name",
    label: "Name",
    placeholder: "Enter Name",
    type: "text",
    gridCols: 4,
    required: true,
    maxLength: 50,
    validate: (value: string) => {
      if (value && value.length < 2) {
        return "Name must be at least 2 characters long";
      }
      return null;
    },
  },
  {
    name: "description",
    label: "Description",
    placeholder: "Enter Description",
    type: "textarea",
    gridCols: 4,
    required: false,
    maxLength: 50,
  },
  {
    name: "tat_days",
    label: "TAT Days",
    placeholder: "Enter TAT Days",
    type: "number",
    gridCols: 4,
    required: false,
    maxLength: 50,
  },
];
