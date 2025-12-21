import { format } from "date-fns";
import {
  DateFilter,
  DropdownFilter,
  TextInputFilter,
} from "../types/advance-filter.types";

export function formatFilterDisplay(key: string, value: any) {
  const labelMap: Record<string, string> = {
    createdAt: "Created At",
    updatedAt: "Updated At",
    productType: "Product Type",
    department: "Department",
    fraudNature: "Incident Categorisation",
    caseId: "Case ID",
  };

  const filterLabel =
    labelMap[key] ?? key.charAt(0).toUpperCase() + key.slice(1);

  let operator = "Is";
  let displayValue = "";

  if (Array.isArray(value)) {
    operator = "Is";
    displayValue = value.join(", ") || "None selected";
  } else if ((value as DateFilter).startDate !== undefined) {
    const df = value as DateFilter;

    const fmt = (d?: string) =>
      d ? format(new Date(d), "dd MMM, yyyy") : "N/A";

    switch (df.type) {
      case "Before":
      case "After":
      case "On":
      case "Not On":
        operator = df.type;
        displayValue = fmt(df.startDate);
        break;
      case "Between":
      case "Not Between":
        operator = df.type;
        displayValue = `${fmt(df.startDate)} and ${fmt(df.endDate)}`;
        break;

      default:
        operator = "Is";
        displayValue = df.type;
    }
  } else if ((value as DropdownFilter).values !== undefined) {
    const dv = value as DropdownFilter;

    const opMap: Record<string, string> = {
      EQUALS: "Equals",
      NOTEQUALS: "Not equals",
      IS_ANY_OF: "Is any of",
      IS_NOT_ANY_OF: "Is not any of",
    };

    operator = opMap[dv.type] ?? dv.type;
    displayValue = dv.values.join(", ");
  } else if ((value as TextInputFilter).value !== undefined) {
    const tv = value as TextInputFilter;
    operator = tv.type;
    displayValue = tv.value;
  }

  return { filterLabel, operator, displayValue };
}
