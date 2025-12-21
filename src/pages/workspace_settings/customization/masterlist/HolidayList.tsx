import { AppDispatch, RootState } from "@/store/store";
import {
  addMasterData,
  fetchMasterData,
  setSearchQuery,
  toggleMasterDataStatus,
  updateMasterData,
} from "@/store/workspace_settings/customisation/masterListSlice";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { useDispatch, useSelector } from "react-redux";
import PageTitle from "@/components/ui/custom/page-title";
import { handleError } from "@/utils/shared.utils";
import PageLoader from "@/components/ui/custom/page-loader";
import ConfirmationModal from "@/components/ui/custom/confirmation-modal";
import { useDebounce } from "use-debounce";
import { DEBOUNCE_DELAY } from "./Fields";
import { PaginationState } from "@tanstack/react-table";
import { DataTable } from "@/components/table/Datatable";
import FormModal from "@/components/forms/FormModal";
import { FormRenderer } from "@/components/forms/FormRenderer";
import { usePermissions } from "@/routes/context/PermissionContext";
import { actionPermissions } from "@/routes/constants/permissionRouteMapping";
import { holidayListFormFields } from "@/data/fields/masterlist/field";
import { ColumnConfig, generateColumns } from "@/utils/column-generator";
import { toastApi } from "@/components/toast/ToastProvider";

const HolidayList: React.FC = ({}) => {
  const dispatch = useDispatch<AppDispatch>();
  const masterKey = "HolidayList";
  const { hasPermission } = usePermissions();
  const canWrite = hasPermission(actionPermissions.MANAGE_MASTER_LIST);
  const { data, paginationInfo, activeSearchQuery, loading } = useSelector(
    (state: RootState) => ({
      data: state.masterList.data.HolidayList || [],
      paginationInfo: state.masterList.paginationInfo.HolidayList,
      activeSearchQuery: state.masterList.searchQueries.HolidayList || "",
      loading: state.masterList.loading,
    })
  );

  const [formModalOpen, setFormModalOpen] = useState(false);
  const [updateRowData, setUpdateRowData] = useState<any>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [dataToToggle, setDataToToggle] = useState<any | null>(null);
  const [searchInput, setSearchInput] = useState(activeSearchQuery);
  const [debouncedSearch] = useDebounce(searchInput, DEBOUNCE_DELAY);
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });
  const {
    register,
    handleSubmit,
    control,
    reset,
    getValues,
    formState: { errors },
  } = useForm<Record<string, string>>();

  const pageCount = paginationInfo?.totalPages ?? -1;
  const totalRecords = paginationInfo?.totalRecords ?? 0;

  useEffect(() => {
    if (debouncedSearch !== activeSearchQuery) {
      dispatch(
        setSearchQuery({ key: masterKey, query: debouncedSearch || null })
      );
      setPagination((prev) => ({ ...prev, pageIndex: 0 }));
    }
  }, [debouncedSearch, dispatch, activeSearchQuery]);

  useEffect(() => {
    dispatch(
      fetchMasterData({
        key: masterKey,
        page: pagination.pageIndex + 1,
        limit: pagination.pageSize,
        q: activeSearchQuery,
      })
    );
    if (searchInput !== activeSearchQuery) {
      setSearchInput(activeSearchQuery);
    }
  }, [dispatch, pagination.pageIndex, pagination.pageSize, activeSearchQuery]);

  const onSubmit = async (data: Record<string, any>) => {
    const validationErrors: string[] = [];
    if (!data.name?.trim()) {
      validationErrors.push("Name is required");
    }
    if (!updateRowData && Array.isArray(data)) {
      const isDuplicate = data.some(
        (data: any) => data.name.toLowerCase() === data.name.toLowerCase()
      );
      if (isDuplicate) {
        validationErrors.push("Item with this name already exists");
      }
    }

    if (validationErrors.length > 0) {
      toastApi.error(validationErrors.join(", "));
      return;
    }
    if (isSubmitting) return;

    try {
      setIsSubmitting(true);
      const formattedData: any = {
        name: data.name.trim(),
        date: data.date,
      };
      if (updateRowData) {
        const response = await dispatch(
          updateMasterData({
            key: masterKey,
            id: updateRowData?.id,
            payload: formattedData,
          })
        ).unwrap();
        toastApi.success(response.message || "Data updated successfully");
      } else {
        const response = await dispatch(
          addMasterData({ key: masterKey, payload: formattedData })
        ).unwrap();
        toastApi.success(response.message || "Data added successfully");
      }

      setUpdateRowData(null);
      setFormModalOpen(false);
      reset({});
    } catch (err: any) {
      handleError(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleStatus = async () => {
    if (isSubmitting) return;
    try {
      const response = await dispatch(
        toggleMasterDataStatus({
          key: masterKey,
          id: dataToToggle.id,
        })
      ).unwrap();
      toastApi.success(response?.message || "Status updated successfully");
    } catch (err: any) {
      handleError(err);
    }
  };

  const handleNewItem = () => {
    reset({});
    setUpdateRowData(null);
    setFormModalOpen(true);
  };

  const handleClose = () => {
    setFormModalOpen(false);
    reset({});
  };

  const handleRequestToggleConfirmation = (data: any) => {
    setDataToToggle(data);
    setIsConfirmModalOpen(true);
  };
  const handleCancelToggle = () => {
    setIsConfirmModalOpen(false);
    setDataToToggle(null);
  };
  const openEditModal = (data: any) => {
    reset({ ...data });
    setUpdateRowData(data);
    setFormModalOpen(true);
  };

  const holidayColumnConfigs: ColumnConfig[] = [
    { accessorKey: "name", header: "Name", isPrimary: true, size: 200 },
    { accessorKey: "date", header: "Date", isDate: true, size: 150 },
    {
      accessorKey: "is_active",
      header: "Status",
      isStatus: true,
      size: 100,
    },
  ];

  const columns = useMemo(
    () =>
      generateColumns({
        columnConfigs: holidayColumnConfigs,
        handleUpdate: openEditModal,
        requestToggleConfirmation: handleRequestToggleConfirmation,
        canWrite,
      }),
    [canWrite]
  );

  const handleSearchInputChange = useCallback((query: string) => {
    setSearchInput(query);
  }, []);

  return (
    <div className="flex flex-col h-full px-2 lg:max-w-[85%] mx-auto">
      <PageTitle>{masterKey.replace(/([a-z])([A-Z])/g, "$1 $2")}</PageTitle>
      {loading && !data ? (
        <PageLoader />
      ) : (
        <DataTable
          data={data}
          isLoading={loading && !formModalOpen}
          columnConfig={{
            columns: columns,
            showColumnVisibilityToggle: false,
          }}
          paginationConfig={{
            pagination: pagination,
            onPaginationChange: setPagination,
            pageCount: pageCount,
            totalRecords: totalRecords,
          }}
          searchConfig={{
            searchQuery: searchInput || "",
            onSearchChange: handleSearchInputChange,
            manualFiltering: true,
          }}
          toolbarConfig={{
            ...(canWrite && {
              handleAddNew: handleNewItem,
              addNewButtonLabel: `New Holiday`,
            }),
          }}
        />
      )}
      {formModalOpen && (
        <FormModal
          onClose={handleClose}
          title={`${updateRowData ? "Update" : "Add"} ${masterKey.replace(
            /([a-z])([A-Z])/g,
            "$1 $2"
          )}`}
          onSave={handleSubmit(onSubmit)}
          updateMode={Boolean(updateRowData)}
          sheetModal={true}
        >
          <div>
            <FormRenderer
              fields={holidayListFormFields}
              register={register}
              control={control}
              errors={errors}
              getValues={getValues}
            />
          </div>
        </FormModal>
      )}
      {dataToToggle && (
        <ConfirmationModal
          open={isConfirmModalOpen}
          onOpenChange={setIsConfirmModalOpen}
          title="Confirm Status Change"
          description={
            <>
              Are you sure you want to mark role{" "}
              <strong>{dataToToggle.name}</strong> as{" "}
              <strong>{dataToToggle.isActive ? "Inactive" : "Active"}</strong>?
            </>
          }
          onConfirm={toggleStatus}
          onCancel={handleCancelToggle}
          isConfirming={isSubmitting}
        />
      )}
    </div>
  );
};

export default HolidayList;
