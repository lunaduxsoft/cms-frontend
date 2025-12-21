import { Field } from "@/data/interfaces/shared.interface";

export const loginFields: Field[] = [
  {
    name: "email",
    label: "Email",
    placeholder: "Enter Email",
    type: "email",
    gridCols: 4,
    required: true,
  },
  {
    name: "password",
    label: "Password",
    placeholder: "Enter Password",
    type: "password",
    gridCols: 4,
    required: true,
  },
];
