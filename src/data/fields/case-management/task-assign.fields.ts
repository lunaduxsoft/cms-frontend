import { Field } from "@/data/interfaces/shared.interface";

export const taskAssignFormFields = (
  taskOptions: { id: string; label: string; value: string }[],
  userOptions: { id: string; label: string; value: string }[]
): Field[] => [
  {
    name: "task_list_id",
    label: "Select Task",
    placeholder: "Select task",
    type: "select",
    gridCols: 4,
    required: true,
    options: taskOptions,
    search: true,
  },
  {
    name: "assigned_user_id",
    label: "Assign To User",
    placeholder: "Select user",
    type: "select",
    gridCols: 4,
    required: true,
    options: userOptions,
    search: true,
  },
];
