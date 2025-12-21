import React, { useMemo, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useDebounce } from "use-debounce";
import { PaginationState } from "@tanstack/react-table";
import { submissionsColumns } from "@/components/table/columns/request-management/submissionsColumns";
import { DEBOUNCE_DELAY } from "@/data/constants/shared.constants";
import { useGetRequestListQuery } from "@/store/request-management/requestManagementApiSlice";
import { RequestManagementDataTable } from "@/components/table/RequestManagementDataTable";
import { usePermissions } from "@/routes/context/PermissionContext";
import { actionPermissions } from "@/routes/constants/permissionRouteMapping";
import { RootState } from "@/store/store";
import { useSelector } from "react-redux";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";

const RequestList: React.FC<{
  tab: "Submissions" | "Approvals" | "AllRequests";
}> = ({ tab }) => {
  const navigate = useNavigate();

  const { searchResults, isFilterSearchActive, filterSearchMeta } = useSelector(
    (state: RootState) => state.requestFilters
  );

  const { hasPermission } = usePermissions();
  const canCreateRequest = hasPermission(actionPermissions.CREATE_REQUEST);

  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch] = useDebounce(searchInput, DEBOUNCE_DELAY);
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });
  const [myPendingApproval, setMyPendingApproval] = useState(
    tab === "Approvals" ? true : false
  );
  const effectiveRequestTabFilter = useMemo(() => {
    if (tab !== "Approvals") return tab;

    return myPendingApproval ? "MyPendingApproval" : "Approvals";
  }, [tab, myPendingApproval]);

  const {
    data,
    isLoading: isQueryLoading,
    isFetching,
  } = useGetRequestListQuery(
    {
      page: pagination.pageIndex + 1,
      limit: pagination.pageSize,
      search: debouncedSearch,
      requestTabFilter: effectiveRequestTabFilter,
    },
    { skip: isFilterSearchActive }
  );

  // ✅ Merge API data or Filter results
  const rawList: any[] = useMemo(() => {
    if (isFilterSearchActive && searchResults) return searchResults;
    return data?.data ?? [];
  }, [isFilterSearchActive, searchResults, data?.data]);

  const paginationInfo = useMemo(() => {
    if (isFilterSearchActive && filterSearchMeta) {
      return (
        filterSearchMeta.pagination || {
          totalPages: filterSearchMeta.totalPages,
          totalRecords: filterSearchMeta.totalRecords,
        }
      );
    }
    return data?.pagination;
  }, [isFilterSearchActive, filterSearchMeta, data?.pagination]);

  const pageCount = paginationInfo?.totalPages ?? -1;
  const totalRecords = paginationInfo?.totalRecords ?? 0;

  const submissionsData =
    rawList.map((item: any) => {
      const assignments = item.request_assignment || [];

      const latest =
        assignments.length > 0 ? assignments[assignments.length - 1] : null;

      if (!latest || !latest.assigned_user) {
        return { ...item, current_approver: "-" };
      }

      if (latest.request_assignment_type === "SUBMITTER") {
        return { ...item, current_approver: "-" };
      }

      const u = latest.assigned_user;
      const fullName = [u.first_name, u.middle_name, u.last_name]
        .filter(Boolean)
        .join(" ");

      return { ...item, current_approver: fullName || "-" };
    }) ?? [];

  const handleSearchInputChange = useCallback((query: string) => {
    setSearchInput(query);
    setPagination((prev) => ({ ...prev, pageIndex: 0 }));
  }, []);

  const handleRowClick = (row: any) => {
    navigate(`/request-management/view/${row?.id}?origin=${tab}`);
  };

  const columns = useMemo(() => submissionsColumns, [tab]);

  const isLoading = isQueryLoading || isFetching;

  return (
    <div>
      <RequestManagementDataTable
        data={submissionsData}
        slug="/request-management"
        isLoading={isLoading}
        columnConfig={{
          columns,
          showColumnVisibilityToggle: true,
        }}
        toolbarConfig={{
          filter: true,
          ...(tab === "Approvals" && {
            myPendingApprovalToggle: (
              <div className="flex items-center gap-2 border-l pl-3">
                <Label>My Pending Approval</Label>
                <Switch
                  checked={myPendingApproval}
                  onCheckedChange={(val) => setMyPendingApproval(val)}
                />
              </div>
            ),
          }),
          ...(canCreateRequest && {
            addNewButtonLabel: "New Request",
            handleAddNew: () =>
              navigate(`/request-management/create-submission`),
          }),
        }}
        searchConfig={{
          searchQuery: searchInput,
          onSearchChange: handleSearchInputChange,
          manualFiltering: true,
        }}
        paginationConfig={{
          pagination,
          onPaginationChange: setPagination,
          pageCount,
          totalRecords,
        }}
        sortingConfig={{
          sorting: [],
          onSortingChange: () => {},
          showSorting: true,
          manualSorting: false,
        }}
        onRowClick={handleRowClick}
        dynamicLevels={[]}
      />
    </div>
  );
};

export default RequestList;
