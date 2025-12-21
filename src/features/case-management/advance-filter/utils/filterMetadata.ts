import { FilterMetadata } from "../types/advance-filter.types";

export function transformFieldNameToKey(fieldName: string) {
  const map: Record<string, string> = {
    created_at: "createdAt",
    updated_at: "updatedAt",
    case_id: "caseId",
    reference_id: "referenceId",
    product_type_id: "productType",
    incident_categorization_id: "incidentCategorization",
    group: "department",
    user: "user",
    case_status: "caseStatus",
  };

  return map[fieldName] ?? fieldName;
}

export function getOptionDisplayName(option: any, metadata: FilterMetadata) {
  if (metadata.reference === "user") {
    const full = [option.first_name, option.middle_name, option.last_name]
      .filter(Boolean)
      .join(" ");

    return full || option.name;
  }
  return option.name;
}
