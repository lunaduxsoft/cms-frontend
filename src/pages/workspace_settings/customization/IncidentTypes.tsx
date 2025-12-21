import { useCallback, useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "@/store/store";
import {
  addIncidentType,
  fetchIncidentTypes,
  setIncidentTypesSearchQuery,
  updateIncidentType,
} from "@/store/workspace_settings/customisation/incidentTypesSlice";
import { PaginationState } from "@tanstack/react-table";
import { handleError, handleFetchError } from "@/utils/shared.utils";
import PageTitle from "@/components/ui/custom/page-title";
import { useForm } from "react-hook-form";
import { incidentTypesColumns } from "@/components/table/columns/customisation/incidentTypesColumns";
import FormModal from "@/components/forms/FormModal";
import { sharedFormFields } from "@/data/fields/shared";
import ConfirmationModal from "@/components/ui/custom/confirmation-modal";
import { useDebounce } from "use-debounce";
import { DEBOUNCE_DELAY } from "./masterlist/Fields";
import { DataTable } from "@/components/table/Datatable";
import { FormRenderer } from "@/components/forms/FormRenderer";
import { toastApi } from "@/components/toast/ToastProvider";

const IncidentTypes = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { incidentTypes, paginationInfo, searchQuery, loading } = useSelector(
    (state: RootState) => state.incidentTypes
  );
  const [formModalOpen, setFormModalOpen] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [updateRowData, setUpdateRowData] = useState<any | null>(null);
  const [isViewMode, setIsViewMode] = useState(false);
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [dataToToggle, setDataToToggle] = useState<any | null>(null);
  const [searchInput, setSearchInput] = useState(searchQuery);
  const [debouncedSearch] = useDebounce(searchInput, DEBOUNCE_DELAY);
  const {
    register,
    handleSubmit,
    control,
    reset,
    getValues,
    formState: { errors },
  } = useForm<Record<string, any>>();
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });
  const pageCount = paginationInfo?.totalPages ?? -1;
  const totalRecords = paginationInfo?.totalRecords ?? 0;
  useEffect(() => {
    if (debouncedSearch !== searchQuery) {
      dispatch(setIncidentTypesSearchQuery(String(debouncedSearch)));
    }
  }, [debouncedSearch, dispatch, searchQuery]);
  useEffect(() => {
    dispatch(
      fetchIncidentTypes({
        page: pagination.pageIndex + 1,
        limit: pagination.pageSize,
        search: searchQuery ?? undefined,
      })
    )
      .unwrap()
      .catch((fetchError) => {
        handleFetchError(fetchError);
      });
  }, [dispatch, pagination.pageIndex, pagination.pageSize, searchQuery]);
  const handleRequestToggleConfirmation = (data: any) => {
    setDataToToggle(data);
    setIsConfirmModalOpen(true);
  };

  const handleCancelToggle = () => {
    setIsConfirmModalOpen(false);
    setDataToToggle(null);
  };
  const handleSave = async (data: Record<string, string>) => {
    const validationErrors: string[] = [];
    if (!data.name || data.name.trim() === "") {
      validationErrors.push("Name is required");
    }
    if (!data.description || data.description.trim() === "") {
      validationErrors.push("Description is required");
    }
    if (!updateRowData) {
      const isDuplicate = incidentTypes.some(
        (group: any) => group.name.toLowerCase() === data.name.toLowerCase()
      );
      if (isDuplicate) {
        validationErrors.push("A Incident Type with this name already exists");
      }
    }
    if (validationErrors.length > 0) {
      toastApi.error(validationErrors.join(", "));
      return;
    }
    if (isSubmitting) return;
    try {
      setIsSubmitting(true);
      const formattedData: {
        name: string;
        description: string;
        isActive?: boolean;
      } = {
        name: data.name.trim(),
        description: data.description.trim(),
      };
      if (updateRowData) {
        formattedData.isActive = Boolean(data.isActive);
        await dispatch(
          updateIncidentType({ id: updateRowData.id, ...formattedData })
        ).unwrap();
        toastApi.success("Incident Type updated successfully");
      } else {
        await dispatch(addIncidentType(formattedData)).unwrap();
        toastApi.error("Incident Type added successfully");
      }
      setUpdateRowData(null);
      setFormModalOpen(false);
    } catch (error: any) {
      handleError(error);
    } finally {
      setIsSubmitting(false);
    }
  };
  const toggleStatus = async () => {
    if (!dataToToggle || isSubmitting) return;
    try {
      setIsSubmitting(true);
      const updatedData = {
        ...dataToToggle,
        isActive: !dataToToggle.isActive,
      };
      const response = await dispatch(updateIncidentType(updatedData)).unwrap();
      toastApi.success(response?.message || "Status updated successfully");
      handleCancelToggle();
    } catch (error: any) {
      handleError(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const onSubmit = (data: Record<string, any>) => {
    handleSave(data);
  };

  const openAddModal = () => {
    reset({});
    setUpdateRowData(null);
    setIsViewMode(false);
    setFormModalOpen(true);
  };

  const openEditModal = (rowData: any) => {
    reset({ ...rowData });
    setUpdateRowData(rowData);
    setIsViewMode(false);
    setFormModalOpen(true);
  };

  const closeAddModal = () => {
    setFormModalOpen(false);
    setUpdateRowData(null);
    setIsViewMode(false);
    reset({});
  };
  const columns = useMemo(
    () =>
      incidentTypesColumns({
        handleUpdate: openEditModal,
        requestToggleConfirmation: handleRequestToggleConfirmation,
      }),
    [reset]
  );
  const handleSearchInputChange = useCallback((query: string) => {
    setSearchInput(query);
  }, []);

  return (
    <div>
      <div className="w-full md:w-[80%] mx-auto mt-4">
        <PageTitle>Incident Types</PageTitle>
        <DataTable
          data={incidentTypes}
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
            handleAddNew: openAddModal,
            addNewButtonLabel: "New Incident Type",
          }}
        />
      </div>

      {formModalOpen && (
        <FormModal
          title={
            isViewMode
              ? `View Incident Type`
              : `${updateRowData ? "Update" : "Add"} Incident Type`
          }
          onClose={closeAddModal}
          onSave={handleSubmit(onSubmit)}
          updateMode={Boolean(updateRowData)}
          sheetModal={true}
          viewMode={isViewMode}
        >
          <div className={``}>
            <form onSubmit={handleSubmit(onSubmit)}>
              <FormRenderer
                fields={sharedFormFields}
                register={register}
                control={control}
                errors={errors}
                getValues={getValues}
                updateRowData={updateRowData}
                viewMode={isViewMode}
              />
            </form>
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

export default IncidentTypes;
