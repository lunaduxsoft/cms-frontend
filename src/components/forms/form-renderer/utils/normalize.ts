import { FieldMasterType } from "@/data/enums/shared.enums";
import {
  FormField,
  PayloadField,
} from "@/data/interfaces/create-case.interface";

export const isValueEmpty = (val: any) =>
  val === null || typeof val === "undefined" || val === "";

export const normalizeDateToString = (
  date: Date | string | null
): string | null => {
  if (!date) return null;
  const d = new Date(date);
  if (isNaN(d.getTime())) return null;

  const tzOffset = d.getTimezoneOffset() * 60000;
  const localDate = new Date(d.getTime() - tzOffset);
  return localDate.toISOString().split("T")[0];
};

export const normalizeForComparison = (value: any) => {
  if (isValueEmpty(value)) return null;
  const date = new Date(value);
  return !isNaN(date.getTime()) ? date.getTime() : value;
};

export function normalizeFieldValue(
  field: FormField,
  rawValue: unknown,
  uploadedFiles: Record<string, File[]>
): PayloadField | null {
  const hadOriginalValue =
    field.submittedValue !== null && field.submittedValue !== undefined;
  const isNowEmpty =
    rawValue === null || rawValue === undefined || rawValue === "";
  const type = field.field.type || "SECTION";
  if (field.type === FieldMasterType.FILE_UPLOAD) {
    const files = uploadedFiles[field.id] || [];
    if (!files.length) return null;
    return {
      form_field_id: field.id,
      rawValue: null,
      filenames: files.map((f) => f.name),
    };
  }

  if (hadOriginalValue && isNowEmpty) {
    return { form_field_id: field.id, rawValue: null };
  }

  if (isNowEmpty) {
    return null;
  }

  if (type === FieldMasterType.NUMBER) {
    const num = Number(rawValue);
    return isNaN(num) ? null : { form_field_id: field.id, rawValue: num };
  }

  if (
    type === FieldMasterType.CHECKBOX_SINGLE &&
    typeof rawValue === "boolean"
  ) {
    return { form_field_id: field.id, rawValue: rawValue ? "yes" : "no" };
  }

  if (
    type === FieldMasterType.DATE &&
    rawValue instanceof Date &&
    !isNaN(rawValue.getTime())
  ) {
    return { form_field_id: field.id, rawValue: rawValue.toISOString() };
  }

  return { form_field_id: field.id, rawValue: String(rawValue) };
}
