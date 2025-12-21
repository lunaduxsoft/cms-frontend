import { getRequest, postRequest } from "@/utils/api-functions";
import { handleError } from "@/utils/shared.utils";
import { CleanedWorkflowRule } from "../utils/caseBulkAssign.utils";

export const bulkAssignCaseService = {
  async getFormTypes() {
    const response = await getRequest("/form-type/dropdown/list");
    if (!response.success) {
      handleError(response?.error);
      return [];
    }
    return response.data?.data || [];
  },

  async getFormsByFormType(formTypeId: string) {
    const response = await getRequest(`/forms/form-type/${formTypeId}`);
    if (!response.success) {
      handleError(response?.error);
      return [];
    }
    return response.data?.data || [];
  },

  async getWorkflowCases(
    workflowId: string,
    pageIndex: number,
    pageSize: number,
    cleanedRules: CleanedWorkflowRule[]
  ) {
    const page = pageIndex + 1;
    const limit = pageSize;

    const response = await postRequest(
      `/bulk-assign-case/filter/cases/${workflowId}?page=${page}&limit=${limit}`,
      cleanedRules
    );

    if (!response.success) {
      handleError(response?.error);
      return {
        items: [],
        pagination: {
          pageIndex,
          pageSize,
          pageCount: 0,
          totalRecords: 0,
        },
      };
    }

    const items = response.data?.data || [];
    const apiPagination = response.data?.pagination || {};

    const apiPage =
      typeof apiPagination.page === "number" ? apiPagination.page : page;
    const apiLimit =
      typeof apiPagination.limit === "number" ? apiPagination.limit : limit;
    const totalRecords =
      typeof apiPagination.totalRecords === "number"
        ? apiPagination.totalRecords
        : items.length;

    const pageCount = totalRecords > 0 ? Math.ceil(totalRecords / apiLimit) : 0;

    return {
      items,
      pagination: {
        pageIndex: apiPage - 1,
        pageSize: apiLimit,
        pageCount,
        totalRecords,
      },
    };
  },

  async getWorkflowDetails(workflowId: string) {
    const response = await getRequest(`/workflows/${workflowId}`);
    if (!response.success) {
      handleError(response?.error || "Failed to load workflow details");
      return null;
    }
    return response.data?.data || null;
  },

  async getGroupLevelUsers(levelIds: string[]) {
    const results: Record<string, any[]> = {};

    for (const id of levelIds) {
      const res = await getRequest(`/workflows/user-level/group/${id}`);

      if (res.success) {
        results[id] = res.data?.data || [];
      } else {
        results[id] = [];
      }
    }

    return results;
  },

  async getWorkflowIdsForRules(cleanedRules: CleanedWorkflowRule[]) {
    const response = await postRequest(
      "/bulk-assign-case/filter/get-workflow",
      cleanedRules
    );

    if (!response.success) {
      return { success: false, ids: [] as string[], raw: response };
    }

    const ids: string[] = response?.data?.data?.workflowIds || [];
    return { success: true, ids, raw: response };
  },

  async getFormFields(formId: string) {
    const response = await getRequest(`/forms/${formId}`);
    if (!response.success) return [];
    return response.data?.data ?? [];
  },
};
