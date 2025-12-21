import { useCallback, useEffect, useState } from "react";
import { getRequest } from "@/utils/api-functions";
import { Field } from "../types/form-details.types";
import { handleError } from "@/utils/shared.utils";

export const useFields = () => {
  const [fields, setFields] = useState<Field[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const fetchFields = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await getRequest("/field/dropdown/list");
      if (response.success) {
        setFields(response.data.data);
      }
    } catch (error: any) {
      handleError(error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchFields();
  }, [fetchFields]);

  return {
    fields,
    fetchFields,
    isLoading,
  };
};
