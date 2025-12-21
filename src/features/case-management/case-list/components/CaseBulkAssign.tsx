import SheetModal from "@/components/ui/custom/sheet-modal";
import React, { useCallback, useEffect, useState } from "react";
import CaseFilterRuleBuilder from "./CaseFilterRuleBuilder";
import { WorkflowRule } from "@/data/interfaces/workflow.interface";
import { RulesLogicalOperator, RuleType } from "@/data/enums/workflows.enums";
import CriteriaPatternEditor from "@/components/forms/rule-builder/CriteriaPatternEditor";
import { Paragraph, SmallText } from "@/components/ui/custom/typography";
import { getRequest, postRequest } from "@/utils/api-functions";
import { toastApi } from "@/components/toast/ToastProvider";
import PageLoader from "@/components/ui/custom/page-loader";
import { handleError } from "@/utils/shared.utils";
import SearchSelect from "@/components/ui/custom/search-select";
import { CMDataTable } from "@/components/table/CMDataTable";
import { bulkAssignCaseColumns } from "@/components/table/columns/case-management/bulkAssignCaseColumns";
import { useGetAllUsersQuery } from "@/store/workspace_settings/team/usersApiSlice";
import { Filter, ListChecks, UserPlus } from "lucide-react";
import TabButton from "@/components/ui/custom/tab-button";

const CaseBulkAssign: React.FC<{
  isOpen: boolean;
  onClose: () => void;
}> = ({ isOpen, onClose }) => {
  const [rules, setRules] = useState<WorkflowRule[]>([]);
  const [criteriaPattern, setCriteriaPattern] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formTypes, setFormTypes] = useState<any[]>([]);
  const [forms, setForms] = useState<any[]>([]);
  const [formData, setFormData] = useState({
    formType: "",
    formId: "",
  });
  const [viewMode, setViewMode] = useState<
    "FILTER" | "CASE_LIST" | "ASSIGN_USERS"
  >("FILTER");
  const [workflowIds, setWorkflowIds] = useState<string[]>([]);
  const [workflowCases, setWorkflowCases] = useState<
    Record<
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
    >
  >({});
  const [selectedWorkflowId, setSelectedWorkflowId] = useState<string | null>(
    null
  );
  const [selectedCaseIds, setSelectedCaseIds] = useState<string[]>([]);
  const [workflowDetails, setWorkflowDetails] = useState<any>(null);
  const [isFetchingWorkflowDetails, setIsFetchingWorkflowDetails] =
    useState(false);
  const [_groupLevelUsers, setGroupLevelUsers] = useState<
    Record<string, any[]>
  >({});
  const [_isFetchingGroupUsers, setIsFetchingGroupUsers] = useState(false);
  const [selectedUserMatrix, setSelectedUserMatrix] = useState<
    Record<string, Record<string, any>>
  >({});

  const tabs = [
    {
      key: "FILTER",
      label: "Filter Cases",
      icon: <Filter size={16} />,
      disabled: false,
    },
    {
      key: "CASE_LIST",
      label: "Case List",
      icon: <ListChecks size={16} />,
      disabled: !workflowIds.length,
    },
    {
      key: "ASSIGN_USERS",
      label: "Assign Users",
      icon: <UserPlus size={16} />,
      disabled: !(selectedCaseIds.length > 0),
    },
  ];

  const { data: usersResponse, isLoading: _usersLoading } =
    useGetAllUsersQuery();
  const allUsers = usersResponse?.data;
  const handleInputChange = (key: string, value: string) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  const generateDefaultPattern = useCallback((count: number): string => {
    if (count === 0) return "";
    if (count === 1) return "1";
    return Array.from({ length: count }, (_, i) => i + 1).join(" AND ");
  }, []);

  const handleRulesChange = useCallback(
    (newRules: WorkflowRule[]) => {
      const oldRuleCount = rules.length;
      const operatorsChanged =
        rules.length === newRules.length &&
        rules.some(
          (oldRule, idx) =>
            oldRule.logical_operator !== newRules[idx].logical_operator
        );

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

      if (
        updatedRules.length !== oldRuleCount ||
        criteriaPattern === "" ||
        operatorsChanged
      ) {
        let newPattern = "1";
        for (let i = 1; i < updatedRules.length; i += 1) {
          const operator =
            updatedRules[i].logical_operator === RulesLogicalOperator.OR
              ? "OR"
              : "AND";
          newPattern += ` ${operator} ${i + 1}`;
        }
        setCriteriaPattern(
          updatedRules.length > 0
            ? newPattern
            : generateDefaultPattern(updatedRules.length)
        );
      }
    },
    [generateDefaultPattern, rules, criteriaPattern]
  );

  const handlePatternChange = useCallback((newPattern: string) => {
    setCriteriaPattern(newPattern);
  }, []);

  useEffect(() => {
    const fetchFormTypes = async () => {
      try {
        const response = await getRequest("/form-type/dropdown/list");
        if (response.success) {
          setFormTypes(response.data.data || []);
        } else {
          handleError(response?.error);
        }
      } catch (error: any) {
        handleError(error);
      }
    };
    fetchFormTypes();
  }, []);

  useEffect(() => {
    const fetchForms = async () => {
      if (!formData.formType) {
        setForms([]);
        return;
      }

      try {
        const response = await getRequest(
          `/forms/form-type/${formData.formType}`
        );
        if (response.success) {
          setForms(response.data.data || []);
        } else {
          handleError(response?.error);
        }
      } catch (error: any) {
        handleError(error);
      }
    };
    fetchForms();
  }, [formData.formType]);

  const formTypeOptions = formTypes.map((ft: any) => ({
    id: ft.id,
    name: ft.name,
  }));

  const formOptions = forms.map((f: any) => ({
    id: f.id,
    name: f.version ? `${f.name} (v${f.version})` : f.name,
  }));

  const fetchWorkflowCases = async (
    workflowId: string,
    pageIndex: number,
    pageSize: number
  ) => {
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
      const cleanedRules = rules.map((r) => {
        let rule_type: RuleType = RuleType.ENTITY_MAPPING;

        if (
          ["product_type_id", "incident_id", "incident_type_id"].includes(
            r.column_name ?? ""
          )
        ) {
          rule_type = RuleType.STATIC;
        }

        return {
          logical_operator: r.logical_operator,
          column_name: r.column_name,
          operator: r.operator,
          values: r.values,
          rule_type,
        };
      });

      const payload = cleanedRules;

      const page = pageIndex + 1;
      const limit = pageSize;

      const response = await postRequest(
        `/bulk-assign-case/filter/cases/${workflowId}?page=${page}&limit=${limit}`,
        payload
      );

      if (response.success) {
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

        const pageCount =
          totalRecords > 0 ? Math.ceil(totalRecords / apiLimit) : 0;

        setWorkflowCases((prev) => ({
          ...prev,
          [workflowId]: {
            data: items,
            pagination: {
              pageIndex: apiPage - 1,
              pageSize: apiLimit,
              pageCount,
              totalRecords,
            },
            loading: false,
          },
        }));
      } else {
        handleError(response?.error);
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
    } catch (error: any) {
      handleError(error);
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

  const fetchWorkflowDetails = async (workflowId: string) => {
    try {
      setIsFetchingWorkflowDetails(true);

      const response = await getRequest(`/workflows/${workflowId}`);

      if (response.success) {
        setWorkflowDetails(response.data?.data || null);
      } else {
        toastApi.error(response?.error || "Failed to load workflow details");
      }
    } catch (err) {
      handleError(err);
    } finally {
      setIsFetchingWorkflowDetails(false);
    }
  };

  const fetchGroupLevelUsers = async () => {
    try {
      setIsFetchingGroupUsers(true);

      const levels = workflowDetails.workflow_group_level;

      const results: Record<string, any[]> = {};

      for (const level of levels) {
        const res = await getRequest(`/workflows/user-level/group/${level.id}`);

        if (res.success) {
          results[level.id] = res.data?.data || [];
        } else {
          results[level.id] = [];
        }
      }

      setGroupLevelUsers(results);
    } catch (e) {
      handleError(e);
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

  const handleAssign = async () => {
    if (rules.length === 0) {
      toastApi.error("Add at least one rule before applying filter.");
      return;
    }

    try {
      setIsSubmitting(true);

      const cleanedRules = rules.map((r) => {
        let rule_type: RuleType = RuleType.ENTITY_MAPPING;

        if (
          ["product_type_id", "incident_id", "incident_type_id"].includes(
            r.column_name ?? ""
          )
        ) {
          rule_type = RuleType.STATIC;
        }

        return {
          logical_operator: r.logical_operator,
          column_name: r.column_name,
          operator: r.operator,
          values: r.values,
          rule_type,
        };
      });

      const payload = cleanedRules;

      const response = await postRequest(
        "/bulk-assign-case/filter/get-workflow",
        payload
      );

      if (response.success) {
        const ids: string[] = response?.data?.data?.workflowIds || [];
        if (!ids.length) {
          toastApi.warning("No workflows found for the given criteria.");
          return;
        }
        setWorkflowIds(ids);
        const initialState: typeof workflowCases = {};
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
      } else {
        toastApi.error(response?.data?.message || "Failed to fetch workflows.");
      }
    } catch (error: any) {
      toastApi.error(error?.message || "An error occurred while filtering.");
    } finally {
      setIsSubmitting(false);
    }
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

  const handleUserSelection = (
    rowId: string,
    colId: string,
    userId: string
  ) => {
    setSelectedUserMatrix((prev) => ({
      ...prev,
      [rowId]: {
        ...(prev[rowId] || {}),
        [colId]: userId,
      },
    }));
  };

  const handleFinalSubmit = () => {
    if (!selectedWorkflowId) {
      toastApi.error("Workflow not selected");
      return;
    }
    if (selectedCaseIds.length === 0) {
      toastApi.error("No cases selected");
      return;
    }

    const groupMappings = (workflowDetails?.workflow_group_level || [])
      .map((rowLevel: any) => {
        const rowId = rowLevel.id;
        const groupId = rowLevel.group?.id;
        const columns = _groupLevelUsers[rowId] || [];
        const selectedUsers = selectedUserMatrix[rowId] || {};

        const mappings = columns
          .map((col: any, index: number) => {
            const userId = selectedUsers[String(index)];
            if (!userId) return null;

            return {
              user_level_id: col.id,
              users_id: userId,
            };
          })
          .filter(Boolean);

        if (mappings.length === 0) return null;

        return {
          group_id: groupId,
          mappings,
        };
      })
      .filter(Boolean);

    const finalPayload = {
      workflow_id: selectedWorkflowId,
      cases_id: selectedCaseIds,
      group_mappings: groupMappings,
    };

    console.log("Final Payload:", JSON.stringify(finalPayload, null, 2));
    toastApi.success("Payload logged to console.");
  };

  const renderFilterView = () => (
    <>
      <div className="flex gap-4 mb-4 hidden">
        <div className="flex-1">
          <SmallText className="mb-1">Form Type</SmallText>
          <SearchSelect
            value={formData.formType}
            onValueChange={(val) => {
              handleInputChange("formType", val as string);
              handleInputChange("formId", "");
            }}
            placeholder="Select Form Type"
            options={formTypeOptions}
            search
          />
        </div>

        <div className="flex-1">
          <SmallText className="mb-1">Form</SmallText>
          <SearchSelect
            value={formData.formId}
            onValueChange={(val) => handleInputChange("formId", val as string)}
            placeholder="Select Form"
            options={formOptions}
            search
            disabled={!formData.formType}
          />
        </div>
      </div>

      <CaseFilterRuleBuilder rules={rules} onChange={handleRulesChange} />

      {rules.length > 0 && (
        <div className="my-4">
          <CriteriaPatternEditor
            pattern={criteriaPattern}
            ruleCount={rules.length}
            onChange={handlePatternChange}
          />
        </div>
      )}
    </>
  );

  const renderCaseListView = () => {
    if (!workflowIds.length) {
      return (
        <Paragraph className="mt-2">
          No workflows available. Apply a filter first.
        </Paragraph>
      );
    }

    return (
      <div className="space-y-6 mt-2">
        {workflowIds.map((id, index) => {
          const wfState = workflowCases[id];
          const pagination = wfState?.pagination || {
            pageIndex: 0,
            pageSize: 10,
            pageCount: 0,
            totalRecords: 0,
          };

          const columns = bulkAssignCaseColumns(
            wfState.data,
            selectedWorkflowId === id ? selectedCaseIds : [],
            (caseId) => handleToggleCase(id, caseId),
            (allIds) => handleToggleAllCases(id, allIds)
          );

          return (
            <div
              key={id}
              className="border rounded-lg overflow-hidden bg-white"
            >
              <div className="px-4 py-2 border-b flex items-center justify-between bg-slate-50">
                <Paragraph>
                  Workflow: <span className="text-primary">{index + 1}</span>
                </Paragraph>

                <SmallText variant="muted">
                  Total Cases:{" "}
                  <span className="text-primary">
                    {pagination.totalRecords}
                  </span>
                </SmallText>
              </div>

              <CMDataTable
                data={wfState?.data || []}
                columnConfig={{
                  columns,
                }}
                paginationConfig={{
                  pagination: {
                    pageIndex: pagination.pageIndex,
                    pageSize: pagination.pageSize,
                  },
                  onPaginationChange: (value) =>
                    handleWorkflowPaginationChange(id, value),
                  pageCount: pagination.pageCount,
                  manualPagination: true,
                  totalRecords: pagination.totalRecords,
                }}
                isLoading={wfState?.loading || false}
                searchConfig={{
                  showSearch: false,
                }}
                sortingConfig={{
                  showSorting: true,
                }}
                toolbarConfig={{
                  handleAddNew: undefined,
                  assignUsersConfig: {
                    show:
                      selectedWorkflowId === id && selectedCaseIds.length > 0,
                    onClick: () => {
                      setViewMode("ASSIGN_USERS");
                    },
                  },
                }}
                displayConfig={{
                  tableHeight: "h-[600px]",
                  noResultsMessage: "No cases found for this workflow.",
                }}
              />
            </div>
          );
        })}
      </div>
    );
  };

  const renderAssignUsersStep = () => (
    <div className="">
      {isFetchingWorkflowDetails && (
        <div className="flex justify-center py-6">
          <PageLoader />
        </div>
      )}

      {!isFetchingWorkflowDetails && workflowDetails && (
        <>
          {workflowDetails?.workflow_group_level && (
            <div className="mt-2 border rounded-lg overflow-hidden">
              <table className="w-full border-collapse">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="border p-2 text-sm font-light">Group</th>
                    <th className="border p-2 text-sm font-light">
                      User Level Columns
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {workflowDetails.workflow_group_level.map((rowLevel: any) => {
                    const cols = _groupLevelUsers[rowLevel.id] || [];

                    return (
                      <tr key={rowLevel.id}>
                        <td className="border p-2 text-sm font-light w-58">
                          {rowLevel.group?.name}
                        </td>
                        <td className="border p-3">
                          <div className="grid grid-cols-3 gap-3">
                            {cols.map((_colItem, colIndex) => (
                              <div key={colIndex} className="min-w-[200px]">
                                <SearchSelect
                                  placeholder={`Select user`}
                                  options={(allUsers ?? []).map((user) => {
                                    const {
                                      first_name,
                                      middle_name,
                                      last_name,
                                      email_id,
                                    } = user;

                                    const fullName = [
                                      first_name,
                                      middle_name,
                                      last_name,
                                    ]
                                      .filter(Boolean)
                                      .join(" ");

                                    return {
                                      id: user.id,
                                      value: user.id,
                                      name:
                                        fullName +
                                        (email_id ? ` (${email_id})` : ""),
                                      label: (
                                        <div className="flex w-full min-w-0">
                                          <div className="flex flex-col min-w-0 w-full">
                                            <SmallText className="break-words whitespace-normal">
                                              {fullName}
                                            </SmallText>
                                            <SmallText
                                              variant="muted"
                                              className="break-words whitespace-normal"
                                            >
                                              {email_id}
                                            </SmallText>
                                          </div>
                                        </div>
                                      ),
                                    };
                                  })}
                                  value={
                                    selectedUserMatrix?.[rowLevel.id]?.[
                                      colIndex
                                    ] || ""
                                  }
                                  onValueChange={(val) =>
                                    handleUserSelection(
                                      rowLevel.id,
                                      String(colIndex),
                                      val as string
                                    )
                                  }
                                />
                              </div>
                            ))}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );

  const handleNextFromCaseList = () => {
    if (selectedCaseIds.length === 0) {
      toastApi.error("Please select at least one case.");
      return;
    }

    setViewMode("ASSIGN_USERS");
  };

  const handleClose = () => {
    setViewMode("FILTER");
    setWorkflowIds([]);
    setWorkflowCases({});
    setRules([]);
    setCriteriaPattern("");
    setFormData({ formType: "", formId: "" });
    onClose();
  };

  return (
    <SheetModal
      title="Bulk Assign Cases"
      isOpen={isOpen}
      onClose={handleClose}
      cancelText={viewMode === "FILTER" ? "Cancel" : ""}
      onCancel={viewMode === "FILTER" ? handleClose : undefined}
      prevText={viewMode !== "FILTER" ? "Back" : undefined}
      onPrev={
        viewMode === "CASE_LIST"
          ? () => setViewMode("FILTER")
          : viewMode === "ASSIGN_USERS"
          ? () => setViewMode("CASE_LIST")
          : undefined
      }
      nextText={
        viewMode === "FILTER"
          ? "Next"
          : viewMode === "CASE_LIST"
          ? "Assign Users"
          : "Assign"
      }
      onNext={
        viewMode === "FILTER"
          ? handleAssign
          : viewMode === "CASE_LIST"
          ? handleNextFromCaseList
          : viewMode === "ASSIGN_USERS"
          ? handleFinalSubmit
          : undefined
      }
      isNextDisabled={viewMode === "CASE_LIST" && selectedCaseIds.length === 0}
      isNextLoading={isSubmitting}
      maxWidth="max-w-[70%]"
    >
      {isSubmitting && (
        <div className="p-4">
          <PageLoader />
        </div>
      )}

      {!isSubmitting && (
        <div className="overflow-y-auto h-full">
          <div className="flex border-b mb-4 px-5">
            {tabs.map((tab) => (
              <TabButton
                key={tab.key}
                label={tab.label}
                icon={tab.icon}
                isActive={viewMode === tab.key}
                disabled={tab.disabled}
                onClick={() => {
                  if (!tab.disabled) setViewMode(tab.key as any);
                }}
                className="px-1"
              />
            ))}
          </div>

          <div className="px-5">
            {viewMode === "FILTER" && renderFilterView()}
            {viewMode === "CASE_LIST" && renderCaseListView()}
            {viewMode === "ASSIGN_USERS" && renderAssignUsersStep()}
          </div>
        </div>
      )}
    </SheetModal>
  );
};

export default CaseBulkAssign;
