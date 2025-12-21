import { getRequest } from "@/utils/api-functions";
import { handleError } from "@/utils/shared.utils";

export const sharedFormsService = {
  async getFormTypes() {
    const response = await getRequest(`/form-type/dropdown/list`);
    if (!response?.success) {
      handleError(response.error);
      return [];
    }
    return response?.data || [];
  },
  async getFormsByFormType(formTypeId: string) {
    const response = await getRequest(`/forms/form-type/${formTypeId}`);
    if (!response?.success) {
      handleError(response.error);
      return [];
    }
    return response?.data || [];
  },
  async getFormFields(formId: string) {
    const response = await getRequest(`/forms/${formId}`);
    if (!response.success) return [];
    return response.data?.data ?? [];
  },
};
