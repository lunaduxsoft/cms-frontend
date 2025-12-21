import { FieldMasterType } from "@/data/enums/shared.enums";
import { Field } from "@/data/interfaces/shared.interface";

export const fieldTypeOptions = Object.values(FieldMasterType).map((value) => ({
  id: value,
  name: value,
  value,
  label: value,
}));

export const fieldsMaster: Field[] = [
  {
    name: "name",
    label: "Name",
    placeholder: "Enter Name",
    type: "text",
    gridCols: 4,
    required: true,
    maxLength: 50,
    validate: (value: string) => {
      if (value && value.length < 3) {
        return "Name must be at least 3 characters long";
      }
      return null;
    },
  },
  {
    name: "type",
    label: "Type",
    placeholder: "Select Type",
    type: "select",
    options: fieldTypeOptions,
    search: true,
    gridCols: 4,
    required: true,
    maxLength: 200,
  },
];

export const holidayListFormFields: Field[] = [
  {
    name: "name",
    label: "Name",
    placeholder: "Enter Name",
    type: "text",
    gridCols: 4,
    required: true,
    maxLength: 50,
  },
  {
    name: "date",
    label: "Date",
    placeholder: "Select Date",
    type: "date",
    gridCols: 4,
    required: true,
    maxLength: 200,
  },
];
