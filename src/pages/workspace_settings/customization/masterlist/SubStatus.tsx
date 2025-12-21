import { AppDispatch, RootState } from "@/store/store";
import {
  addMasterData,
  fetchMasterData,
  fetchMasterDataById,
  fetchMasterDataUnpaginated,
  setSearchQuery,
  toggleMasterDataStatus,
  updateMasterData,
} from "@/store/workspace_settings/customisation/masterListSlice";
import {
  useEffect,
  useMemo,
  useState,
  forwardRef,
  useImperativeHandle,
} from "react";
import { useForm } from "react-hook-form";
import { useDispatch, useSelector } from "react-redux";
import { handleError } from "@/utils/shared.utils";
import PageLoader from "@/components/ui/custom/page-loader";
import ConfirmationModal from "@/components/ui/custom/confirmation-modal";
import { useDebounce } from "use-debounce";
import { DEBOUNCE_DELAY } from "./Fields";
import { PaginationState } from "@tanstack/react-table";
import { DataTable } from "@/components/table/Datatable";
import { FormRenderer } from "@/components/forms/FormRenderer";
import { usePermissions } from "@/routes/context/PermissionContext";
import { actionPermissions } from "@/routes/constants/permissionRouteMapping";
import { subStatusFields } from "@/data/fields/masterlist/sub-status.field";
import { MasterDataItem, MasterKey } from "@/data/interfaces/shared.interface";
import FormModal from "@/components/forms/FormModal";
import { subStatusColumns } from "@/components/table/columns/masterlist/subStatusColumns";
import { toastApi } from "@/components/toast/ToastProvider";

export interface SubStatusHandle {
  handleNewItem: () => void;
}
interface SubStatusProps {
  searchQuery: string;
}

const SubStatus = forwardRef<SubStatusHandle, SubStatusProps>(
  ({ searchQuery }, ref) => {
    const dispatch = useDispatch<AppDispatch>();
    const masterKey = "SubStatus";
    const { hasPermission } = usePermissions();
    const canWrite = hasPermission(actionPermissions.MANAGE_MASTER_LIST);
    const { data, paginationInfo, activeSearchQuery, loading } = useSelector(
      (state: RootState) => ({
        data: state.masterList.data.SubStatus || [],
        paginationInfo: state.masterList.paginationInfo.SubStatus,
        activeSearchQuery: state.masterList.searchQueries.SubStatus || "",
        loading: state.masterList.loading,
      })
    );
    const caseStatuses = useSelector(
      (state: RootState) => state.masterList.data.CaseStatus
    ) as MasterDataItem[];

    const [formModalOpen, setFormModalOpen] = useState(false);
    const [updateRowData, setUpdateRowData] = useState<any>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
    const [dataToToggle, setDataToToggle] = useState<any | null>(null);
    const [debouncedSearch] = useDebounce(searchQuery, DEBOUNCE_DELAY);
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

    const pageCount = paginationInfo?.totalPages ?? 0;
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
      dispatch(fetchMasterDataUnpaginated({ key: "CaseStatus" as MasterKey }));
    }, [dispatch]);

    useEffect(() => {
      dispatch(
        fetchMasterData({
          key: masterKey,
          page: pagination.pageIndex + 1,
          limit: pagination.pageSize,
          q: activeSearchQuery,
        })
      );
    }, [
      dispatch,
      pagination.pageIndex,
      pagination.pageSize,
      activeSearchQuery,
    ]);

    const handleNewItem = () => {
      reset({});
      setUpdateRowData(null);
      setFormModalOpen(true);
    };

    useImperativeHandle(ref, () => ({
      handleNewItem,
    }));

    const onSubmit = async (data: Record<string, any>) => {
      try {
        setIsSubmitting(true);
        const formattedData: Record<string, any> = {
          name: data?.name?.trim(),
          description: data?.description?.trim(),
          case_status_id: data.case_status_id,
        };
        if (updateRowData) {
          formattedData.tat_days = data.tat_days
            ? parseInt(data.tat_days, 10)
            : null;
        } else {
          if (data.tat_days) {
            formattedData.tat_days = parseInt(data.tat_days, 10);
          }
        }
        if (updateRowData) {
          const response = await dispatch(
            updateMasterData({
              key: masterKey,
              id: updateRowData.id,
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
      if (isSubmitting || !dataToToggle) return;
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
    const openEditModal = async (data: any) => {
      try {
        setUpdateRowData(data);
        setFormModalOpen(true);
        const detailedData = await dispatch(
          fetchMasterDataById({ key: masterKey, id: data.id })
        ).unwrap();
        const transformedData = {
          ...detailedData,
          case_status_id: detailedData.case_status?.id,
        };
        reset(transformedData);
      } catch (err: any) {
        handleError(err);
        setFormModalOpen(false);
        setUpdateRowData(null);
      }
    };

    const columns = useMemo(
      () =>
        subStatusColumns({
          handleUpdate: openEditModal,
          requestToggleConfirmation: handleRequestToggleConfirmation,
          canWrite: canWrite,
        }),
      [reset, hasPermission]
    );

    const formFields = useMemo(() => {
      return subStatusFields(caseStatuses);
    }, [caseStatuses]);

    const title = `${updateRowData ? "Update" : "Add"} Status`;

    return (
      <div className="flex-1 flex flex-col min-h-0">
        {loading && !data.length ? (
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
            visibilityConfig={{ hideTopbar: true }}
          />
        )}
        {formModalOpen && (
          <FormModal
            title={title}
            onClose={handleClose}
            onSave={handleSubmit(onSubmit)}
            updateMode={Boolean(updateRowData)}
            sheetModal={true}
          >
            <form onSubmit={handleSubmit(onSubmit)}>
              <FormRenderer
                fields={formFields}
                register={register}
                control={control}
                errors={errors}
                getValues={getValues}
              />
            </form>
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
                <strong>{dataToToggle.isActive ? "Inactive" : "Active"}</strong>
                ?
              </>
            }
            onConfirm={toggleStatus}
            onCancel={handleCancelToggle}
            isConfirming={isSubmitting}
          />
        )}
      </div>
    );
  }
);

export default SubStatus;
