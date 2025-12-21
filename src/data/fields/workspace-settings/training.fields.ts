import { Field } from "@/data/interfaces/shared.interface";

export const trainingMaterialFormFields: Field[] = [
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
    name: "description",
    label: "Description",
    placeholder: "Enter Description",
    type: "textarea",
    gridCols: 4,
    required: false,
    maxLength: 200,
  },
];
