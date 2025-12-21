import { useCallback, useEffect, useState } from "react";
import { WorkflowRule } from "@/data/interfaces/workflow.interface";
import { RulesLogicalOperator } from "@/data/enums/workflows.enums";
import { toastApi } from "@/components/toast/ToastProvider";
import { bulkAssignCaseService } from "../services/bulkAssignCase.service";
import {
  generateCriteriaPattern,
  mapRulesToPayload,
} from "../utils/caseBulkAssign.utils";
import { postRequest } from "@/utils/api-functions";
import { handleError } from "@/utils/shared.utils";
import { useLazyGetUsersByDepartmentQuery } from "@/store/workspace_settings/team/usersApiSlice";

export type CaseBulkAssignViewMode = "FILTER" | "CASE_LIST" | "ASSIGN_USERS";

type WorkflowCasesState = Record<
  string,
  {
    data: any[];
    pagination: {
      pageIndex: number;
      pageSize: number;
      pageCount: number;
      totalRecords: number;
    };
    loading: boolean;
  }
>;

export const useCaseBulkAssign = (isOpen: boolean, onClose: () => void) => {
  const [rules, setRules] = useState<WorkflowRule[]>([]);
  const [criteriaPattern, setCriteriaPattern] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formTypes, setFormTypes] = useState<any[]>([]);
  const [forms, setForms] = useState<any[]>([]);
  const [formData, setFormData] = useState({
    formType: "",
    formId: "",
  });
  const [formFields, setFormFields] = useState<any[]>([]);

  const [viewMode, setViewMode] = useState<CaseBulkAssignViewMode>("FILTER");

  const [workflowIds, setWorkflowIds] = useState<string[]>([]);
  const [workflowCases, setWorkflowCases] = useState<WorkflowCasesState>({});

  const [selectedWorkflowId, setSelectedWorkflowId] = useState<string | null>(
    null
  );
  const [selectedCaseIds, setSelectedCaseIds] = useState<string[]>([]);

  const [workflowDetails, setWorkflowDetails] = useState<any>(null);
  const [isFetchingWorkflowDetails, setIsFetchingWorkflowDetails] =
    useState(false);

  const [groupLevelUsers, setGroupLevelUsers] = useState<Record<string, any[]>>(
    {}
  );
  const [isFetchingGroupUsers, setIsFetchingGroupUsers] = useState(false);
  const [groupUsersByGroupId, setGroupUsersByGroupId] = useState<
    Record<string, any[]>
  >({});

  const [selectedUserMatrix, setSelectedUserMatrix] = useState<
    Record<string, Record<string, any>>
  >({});
  const [pushToUserKey, setPushToUserKey] = useState<string | null>(null);

  const [triggerGetUsersByDepartment] = useLazyGetUsersByDepartmentQuery();

  const handleFormInputChange = (key: string, value: string) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  useEffect(() => {
    if (!isOpen) return;
    const loadFormTypes = async () => {
      const types = await bulkAssignCaseService.getFormTypes();
      setFormTypes(types);
    };

    loadFormTypes();
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const loadForms = async () => {
      if (!formData.formType) {
        setForms([]);
        return;
      }
      const formsResp = await bulkAssignCaseService.getFormsByFormType(
        formData.formType
      );
      setForms(formsResp);
    };

    loadForms();
  }, [isOpen, formData.formType]);

  useEffect(() => {
    if (
      viewMode !== "ASSIGN_USERS" ||
      !workflowDetails?.workflow_group_level?.length
    ) {
      return;
    }

    const loadUsers = async () => {
      const result: Record<string, any[]> = {};

      for (const g of workflowDetails.workflow_group_level) {
        const groupId = g.group?.id;

        if (!groupId) continue;

        try {
          const resp = await triggerGetUsersByDepartment({
            id: groupId,
          }).unwrap();
          result[groupId] = resp?.data || [];
        } catch (e) {
          result[groupId] = [];
        }
      }

      setGroupUsersByGroupId(result);
    };

    loadUsers();
  }, [workflowDetails, viewMode]);

  const formTypeOptions = formTypes.map((ft: any) => ({
    id: ft.id,
    name: ft.name,
  }));

  const formOptions = forms.map((f: any) => ({
    id: f.id,
    name: f.version ? `${f.name} (v${f.version})` : f.name,
  }));

  const generateDefaultPattern = useCallback((count: number): string => {
    if (count === 0) return "";
    if (count === 1) return "1";
    return Array.from({ length: count }, (_, i) => i + 1).join(" AND ");
  }, []);

  const handleRulesChange = useCallback(
    (newRules: WorkflowRule[]) => {
      const updatedRules = newRules.map((rule, index) => ({
        ...rule,
        sequence_order: index + 1,
        logical_operator:
          index === 0
            ? RulesLogicalOperator.WHEN
            : rule.logical_operator === RulesLogicalOperator.WHEN
            ? RulesLogicalOperator.AND
            : rule.logical_operator || RulesLogicalOperator.AND,
      }));

      setRules(updatedRules);

      const newPattern = generateCriteriaPattern(
        updatedRules,
        criteriaPattern,
        generateDefaultPattern
      );
      setCriteriaPattern(newPattern);
    },
    [criteriaPattern, generateDefaultPattern]
  );

  const handlePatternChange = useCallback((newPattern: string) => {
    setCriteriaPattern(newPattern);
  }, []);

  const fetchWorkflowCases = async (
    workflowId: string,
    pageIndex: number,
    pageSize: number
  ) => {
    const cleanedRules = mapRulesToPayload(rules);

    setWorkflowCases((prev) => ({
      ...prev,
      [workflowId]: {
        data: prev[workflowId]?.data || [],
        pagination: prev[workflowId]?.pagination || {
          pageIndex,
          pageSize,
          pageCount: 0,
          totalRecords: 0,
        },
        loading: true,
      },
    }));

    try {
      const { items, pagination } =
        await bulkAssignCaseService.getWorkflowCases(
          workflowId,
          pageIndex,
          pageSize,
          cleanedRules
        );

      setWorkflowCases((prev) => ({
        ...prev,
        [workflowId]: {
          data: items,
          pagination,
          loading: false,
        },
      }));
    } catch (error) {
      setWorkflowCases((prev) => ({
        ...prev,
        [workflowId]: {
          data: [],
          pagination: {
            pageIndex,
            pageSize,
            pageCount: 0,
            totalRecords: 0,
          },
          loading: false,
        },
      }));
    }
  };

  const handleWorkflowPaginationChange = (
    workflowId: string,
    updaterOrValue:
      | ((old: { pageIndex: number; pageSize: number }) => {
          pageIndex: number;
          pageSize: number;
        })
      | { pageIndex: number; pageSize: number }
  ) => {
    const current = workflowCases[workflowId];
    const currentPagination = current?.pagination || {
      pageIndex: 0,
      pageSize: 10,
    };

    const newValue =
      typeof updaterOrValue === "function"
        ? updaterOrValue({
            pageIndex: currentPagination.pageIndex,
            pageSize: currentPagination.pageSize,
          })
        : updaterOrValue;

    const pageSizeChanged = currentPagination.pageSize !== newValue.pageSize;
    const nextPageIndex = pageSizeChanged ? 0 : newValue.pageIndex;

    fetchWorkflowCases(workflowId, nextPageIndex, newValue.pageSize);
  };

  const handleToggleAllCases = (workflowId: string, allIds: string[]) => {
    if (selectedWorkflowId && selectedWorkflowId !== workflowId) {
      setSelectedWorkflowId(workflowId);
      setSelectedCaseIds(allIds);
      return;
    }
    if (!selectedWorkflowId) {
      setSelectedWorkflowId(workflowId);
      setSelectedCaseIds(allIds);
      return;
    }
    const isAllSelected = allIds.every((id) => selectedCaseIds.includes(id));

    if (isAllSelected) {
      setSelectedCaseIds([]);
      setSelectedWorkflowId(null);
    } else {
      setSelectedCaseIds(allIds);
    }
  };

  const handleToggleCase = (workflowId: string, caseId: string) => {
    if (selectedWorkflowId && selectedWorkflowId !== workflowId) {
      setSelectedWorkflowId(workflowId);
      setSelectedCaseIds([caseId]);
      return;
    }
    if (!selectedWorkflowId) {
      setSelectedWorkflowId(workflowId);
      setSelectedCaseIds([caseId]);
      return;
    }

    setSelectedCaseIds((prev) =>
      prev.includes(caseId)
        ? prev.filter((id) => id !== caseId)
        : [...prev, caseId]
    );
  };

  const fetchWorkflowDetails = async (workflowId: string) => {
    try {
      setIsFetchingWorkflowDetails(true);
      const details = await bulkAssignCaseService.getWorkflowDetails(
        workflowId
      );
      setWorkflowDetails(details);
    } finally {
      setIsFetchingWorkflowDetails(false);
    }
  };

  const fetchGroupLevelUsers = async () => {
    if (!workflowDetails?.workflow_group_level?.length) return;

    try {
      setIsFetchingGroupUsers(true);
      const levelIds = workflowDetails.workflow_group_level.map(
        (l: any) => l.id
      );
      const results = await bulkAssignCaseService.getGroupLevelUsers(levelIds);
      setGroupLevelUsers(results);
    } finally {
      setIsFetchingGroupUsers(false);
    }
  };

  useEffect(() => {
    if (viewMode === "ASSIGN_USERS" && selectedWorkflowId) {
      fetchWorkflowDetails(selectedWorkflowId);
    }
  }, [viewMode, selectedWorkflowId]);

  useEffect(() => {
    if (
      viewMode === "ASSIGN_USERS" &&
      workflowDetails?.workflow_group_level?.length
    ) {
      fetchGroupLevelUsers();
    }
  }, [workflowDetails, viewMode]);

  useEffect(() => {
    const loadFormFields = async () => {
      if (!formData.formId) {
        setFormFields([]);
        return;
      }
      const fields = await bulkAssignCaseService.getFormFields(formData.formId);
      const formFields = fields?.pages[0]?.formFields;
      setFormFields(formFields);
    };

    loadFormFields();
  }, [formData.formId]);

  const handleAssign = async () => {
    if (rules.length === 0) {
      toastApi.error("Add at least one rule before applying filter.");
      return;
    }

    try {
      setIsSubmitting(true);

      const cleanedRules = mapRulesToPayload(rules);
      const { success, ids, raw } =
        await bulkAssignCaseService.getWorkflowIdsForRules(cleanedRules);

      if (!success) {
        toastApi.error(raw?.data?.message || "Failed to fetch workflows.");
        return;
      }

      if (!ids.length) {
        toastApi.warning("No workflows found for the given criteria.");
        return;
      }

      setWorkflowIds(ids);

      const initialState: WorkflowCasesState = {};
      ids.forEach((id) => {
        initialState[id] = {
          data: [],
          pagination: {
            pageIndex: 0,
            pageSize: 10,
            pageCount: 0,
            totalRecords: 0,
          },
          loading: false,
        };
      });
      setWorkflowCases(initialState);
      setViewMode("CASE_LIST");

      ids.forEach((id) => {
        fetchWorkflowCases(id, 0, 10);
      });

      toastApi.success("Workflows fetched successfully.");
    } catch (error: any) {
      toastApi.error(error?.message || "An error occurred while filtering.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleNextFromCaseList = () => {
    if (selectedCaseIds.length === 0) {
      toastApi.error("Please select at least one case.");
      return;
    }

    setViewMode("ASSIGN_USERS");
  };

  const handleUserSelection = (
    rowId: string,
    colId: string,
    userId: string,
    defaultUserId?: string
  ) => {
    const currentSelection = selectedUserMatrix[rowId]?.[colId];
    if (!currentSelection && userId === defaultUserId) {
      return;
    }
    setSelectedUserMatrix((prev) => ({
      ...prev,
      [rowId]: {
        ...(prev[rowId] || {}),
        [colId]: userId,
      },
    }));
  };

  const handlePushToUserToggle = (rowId: string, colId: string) => {
    const uniqueKey = `${rowId}-${colId}`;
    setPushToUserKey((prev) => (prev === uniqueKey ? null : uniqueKey));
  };

  const handleFinalSubmit = async () => {
    if (!selectedWorkflowId) {
      toastApi.error("Workflow not selected");
      return;
    }
    if (selectedCaseIds.length === 0) {
      toastApi.error("No cases selected");
      return;
    }

    const workflow_assignments: any[] = [];

    (workflowDetails?.workflow_group_level || []).forEach((row: any) => {
      const rowId = row.id;
      const groupSeq = row.sequence_order;

      const columnUsers = groupLevelUsers[rowId] || [];
      const selectedRow = selectedUserMatrix[rowId] || {};

      columnUsers.forEach((userLevel: any, colIndex: number) => {
        const colIdString = String(colIndex);

        const isPushToUser = pushToUserKey === `${rowId}-${colIdString}`;

        const selectedUserId = selectedRow[colIdString];

        const finalUserId = selectedUserId || userLevel?.assigned_user?.id;

        const isInSelectedMatrix = colIdString in selectedRow;

        if ((isInSelectedMatrix || isPushToUser) && finalUserId) {
          workflow_assignments.push({
            group_level_sequence: groupSeq,
            user_level_sequence: userLevel.sequence_order,
            assign_user_id: finalUserId,
            push_to_user: isPushToUser,
          });
        }
      });
    });

    if (workflow_assignments.length === 0) {
      toastApi.error("Select at least one user to assign.");
      return;
    }

    const finalPayload = {
      caseIds: selectedCaseIds,
      workflow_assignments,
    };

    try {
      setIsSubmitting(true);
      const response = await postRequest(`/bulk-assign-case`, finalPayload);
      if (response.success) {
        toastApi.success(
          response?.data?.message || "Cases assigned successfully!"
        );
        resetState();
        onClose();
      } else {
        handleError(response?.error);
      }
    } catch (error: any) {
      handleError(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetState = () => {
    setViewMode("FILTER");
    setWorkflowIds([]);
    setWorkflowCases({});
    setRules([]);
    setCriteriaPattern("");
    setFormData({ formType: "", formId: "" });
    setSelectedWorkflowId(null);
    setSelectedCaseIds([]);
    setWorkflowDetails(null);
    setGroupLevelUsers({});
    setSelectedUserMatrix({});
    setPushToUserKey(null);
  };

  return {
    rules,
    criteriaPattern,
    isSubmitting,
    formData,
    formTypeOptions,
    formOptions,
    viewMode,
    workflowIds,
    workflowCases,
    selectedWorkflowId,
    selectedCaseIds,
    workflowDetails,
    isFetchingWorkflowDetails,
    groupLevelUsers,
    isFetchingGroupUsers,
    selectedUserMatrix,
    formFields,
    groupUsersByGroupId,
    pushToUserKey,
    setViewMode,
    handleFormInputChange,
    handleRulesChange,
    handlePatternChange,
    handleAssign,
    handleNextFromCaseList,
    handleToggleAllCases,
    handleWorkflowPaginationChange,
    handleToggleCase,
    handleUserSelection,
    resetState,
    handleFinalSubmit,
    handlePushToUserToggle,
  };
};
