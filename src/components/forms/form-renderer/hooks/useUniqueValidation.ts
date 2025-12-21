import { useEffect } from "react";
import { ParsedFieldDF } from "../core/useFormEngine";
import { useDebounce } from "@/utils/use-debounce";
import { postRequest } from "@/utils/api-functions";
import { handleError } from "@/utils/shared.utils";

interface Props {
  watchedValues?: { fields?: Record<string, any> };
  setError?: any;
  clearErrors?: any;
  setUniqueErrors: React.Dispatch<React.SetStateAction<Record<string, string>>>;
  caseSystemId?: string;
  caseId?: string;
  uniqueCache: React.MutableRefObject<
    Record<string, { value: any; valid: boolean; msg: string }>
  >;
}

export const useUniqueValidation = (
  fields: ParsedFieldDF[],
  {
    watchedValues,
    setError,
    clearErrors,
    setUniqueErrors,
    caseSystemId,
    uniqueCache,
  }: Props
) => {
  const values = watchedValues?.fields || {};
  const debouncedValues = useDebounce(values, 500);

  useEffect(() => {
    if (!debouncedValues) return;

    fields.forEach(async (field) => {
      const rules = field.parsedValidationRules || {};
      const stopType = rules.validate_unique;

      if (stopType !== "SOFT_STOP" && stopType !== "HARD_STOP") {
        return;
      }

      const rawValue = debouncedValues[field.id];
      const fieldName = `fields.${field.id}`;

      if (!rawValue) {
        setUniqueErrors((prev) => ({ ...prev, [field.id]: "" }));
        clearErrors?.(fieldName);
        return;
      }

      try {
        const res = await postRequest("/form-submissions/validate-unique", {
          form_field_id: field.field_id,
          rawValue,
        });

        const caseNumbers = res?.data?.data || [];
        const filtered = caseSystemId
          ? caseNumbers.filter((c: string) => c !== caseSystemId)
          : caseNumbers;
        const count = filtered.length;
        const isValid = count === 0;

        if (!isValid) {
          const caseList = filtered.join(", ");
          const countText = count === 1 ? "case" : "cases";
          const msg = `This value already exists in ${count} ${countText}: ${caseList}`;

          uniqueCache.current[field.id] = {
            value: rawValue,
            valid: false,
            msg,
          };

          setUniqueErrors((prev) => ({ ...prev, [field.id]: msg }));

          if (stopType === "HARD_STOP" && setError) {
            setError(fieldName, {
              type: "manual",
              message: msg,
            });
          } else {
            if (stopType === "HARD_STOP" && !setError) {
              console.warn(
                `Field ${field.name} requested HARD_STOP but setError prop was not passed.`
              );
            }
            clearErrors?.(fieldName);
          }
        } else {
          uniqueCache.current[field.id] = {
            value: rawValue,
            valid: true,
            msg: "",
          };
          setUniqueErrors((prev) => ({ ...prev, [field.id]: "" }));
          clearErrors?.(fieldName);
        }
      } catch (error) {
        handleError(error);
      }
    });
  }, [debouncedValues, caseSystemId, setError, clearErrors, fields]);
};
