import { useState, useMemo, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { PaginationState, SortingState } from "@tanstack/react-table";
import { useDebounce } from "use-debounce";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "@/store/store";
import { setCaseListOrigin } from "@/store/sidebar/sidebarSlice";
import { usePermissions } from "@/routes/context/PermissionContext";
import {
  actionPermissions,
  routePermissions,
} from "@/routes/constants/permissionRouteMapping";
import { handleError } from "@/utils/shared.utils";
import { toastApi } from "@/components/toast/ToastProvider";
import { DEBOUNCE_DELAY } from "@/data/constants/shared.constants";
import {
  useGetCaseQuery,
  useUploadCaseBulkMutation,
} from "@/store/case-management/caseManagementApiSlice";
import { useGetEntityLevelsQuery } from "@/store/workspace_settings/automation/entity-hierarchy/entityLevelApiSlice";
import { useGetAllProductTypesQuery } from "@/store/workspace_settings/customisation/productTypesSlice";
import { caseTemplateService } from "../services/caseTemplateService";
import { openTab } from "@/store/case-management/caseTabsSlice";

export const useCaseListPage = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const [params] = useSearchParams();
  const type = params.get("type") || "AwaitingAction";

  // Permissions
  const { hasPermission, loading: permissionsLoading } = usePermissions();
  const canCreateQuickAdd =
    !permissionsLoading && hasPermission(actionPermissions.CREATE_QUICK_ADD);

  // Table State Grouped
  const [table, setTable] = useState({
    pagination: { pageIndex: 0, pageSize: 10 } as PaginationState,
    sorting: [] as SortingState,
    search: "",
    refreshing: false,
  });

  const debouncedSearch = useDebounce(table.search, DEBOUNCE_DELAY)[0];

  // Modal State Grouped
  const [modals, setModals] = useState({
    bulkUpload: false,
    productType: false,
    bulkAssign: false,
  });

  const { searchResults, isFilterSearchActive, filterSearchMeta } = useSelector(
    (s: RootState) => s.filters
  );

  // Data Fetching
  const { data, isLoading, isFetching, refetch } = useGetCaseQuery(
    {
      page: table.pagination.pageIndex + 1,
      limit: table.pagination.pageSize,
      search: debouncedSearch || undefined,
      type,
    },
    { skip: false }
  );

  const { data: entityLevels } = useGetEntityLevelsQuery();
  const { data: productTypesResponse } = useGetAllProductTypesQuery();
  const [uploadBulk] = useUploadCaseBulkMutation();

  // Derived Data
  const dynamicLevels = useMemo(() => {
    return (
      entityLevels?.data
        ?.filter((l) => l.is_active)
        ?.sort((a, b) => a.level_hierarchy - b.level_hierarchy)
        ?.map((l) => l.name) ?? []
    );
  }, [entityLevels]);

  const caseList = useMemo(() => {
    return isFilterSearchActive ? searchResults ?? [] : data?.data ?? [];
  }, [isFilterSearchActive, searchResults, data?.data]);

  const paginationInfo = useMemo(() => {
    return isFilterSearchActive
      ? filterSearchMeta?.pagination
      : data?.pagination;
  }, [isFilterSearchActive, filterSearchMeta, data?.pagination]);

  const actions = {
    setSearch: (q: string) => setTable((prev) => ({ ...prev, search: q })),

    setSorting: (s: any) =>
      setTable((prev) => ({
        ...prev,
        sorting: Array.isArray(s) ? s : [],
      })),
    setPagination: (p: any) =>
      setTable((prev) => {
        const newPagination = typeof p === "function" ? p(prev.pagination) : p;
        return {
          ...prev,
          pagination: {
            pageIndex: Number.isFinite(newPagination.pageIndex)
              ? newPagination.pageIndex
              : 0,
            pageSize:
              Number.isFinite(newPagination.pageSize) &&
              newPagination.pageSize > 0
                ? newPagination.pageSize
                : 10,
          },
        };
      }),

    refresh: async () => {
      setTable((prev) => ({ ...prev, refreshing: true }));
      await refetch();
      setTable((prev) => ({ ...prev, refreshing: false }));
    },

    rowClick: (row: any) => {
      if (!row.id) return;

      dispatch(
        openTab({
          id: row.id,
          caseId: row.case_id,
          origin: type,
        })
      );

      navigate(
        `/case-management/view-new/${row.id}?origin=${encodeURIComponent(
          type
        )}`,
        { state: { slideFromList: true } }
      );
    },

    bulkUpload: async (files: File[]) => {
      if (!files.length) return;
      try {
        const form = new FormData();
        form.append("file", files[0]);
        await uploadBulk(form).unwrap();
        toastApi.success("Bulk upload started.");
        setModals((prev) => ({ ...prev, bulkUpload: false }));
      } catch (err) {
        handleError(err);
      }
    },

    downloadTemplate: async (id: string) => {
      try {
        await caseTemplateService.download(id);
      } catch (err) {
        handleError(err);
      }
    },
  };

  // Permission Guard
  useEffect(() => {
    if (permissionsLoading) return;
    const needed = routePermissions["/cases"][type];
    if (needed && !hasPermission(needed)) {
      navigate("/unauthorized", { replace: true });
    }
  }, [permissionsLoading, type, hasPermission]);

  // Save origin
  useEffect(() => {
    dispatch(setCaseListOrigin(location.pathname + location.search));
  }, []);

  return {
    table,
    modals,
    permissions: { canCreateQuickAdd },
    dynamicLevels,
    caseList,
    productTypes: productTypesResponse?.data ?? [],
    pageCount: paginationInfo?.totalPages ?? -1,
    totalRecords: paginationInfo?.totalRecords ?? 0,
    loading: isLoading || isFetching,
    actions,
    setModals,
  };
};
