import { useEffect, useRef } from "react";
import { ParsedFieldDF } from "../core/useFormEngine";

interface Props {
  getValues?: any;
  setValue: any;
}

export const useEntityDefaults = (
  fields: ParsedFieldDF[],
  { getValues, setValue }: Props
) => {
  const initialized = useRef(new Set<string>());

  useEffect(() => {
    if (!fields || !setValue || !getValues) return;

    fields.forEach((field) => {
      if (!field.entity_value) return;
      if (initialized.current.has(field.id)) return;

      const fieldName = `fields.${field.id}`;
      const currentVal = getValues(fieldName);
      const isEmpty =
        currentVal === null || currentVal === undefined || currentVal === "";

      if (isEmpty) {
        setValue(fieldName, field.entity_value, {
          shouldValidate: true,
          shouldDirty: true,
        });
        initialized.current.add(field.id);
      }
    });
  }, [fields, setValue, getValues]);
};
