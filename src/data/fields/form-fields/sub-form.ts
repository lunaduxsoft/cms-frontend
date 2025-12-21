import { Field } from "@/data/interfaces/shared.interface";

export const subFormFields = (): Field[] => {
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
  ];
};
