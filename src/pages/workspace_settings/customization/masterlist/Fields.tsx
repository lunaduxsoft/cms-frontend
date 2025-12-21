import React, { useEffect, useState, useMemo, useCallback } from "react";
import { useForm, useWatch, Controller } from "react-hook-form";
import { useDispatch, useSelector } from "react-redux";
import { PaginationState } from "@tanstack/react-table";
import { useDebounce } from "use-debounce";
import { AppDispatch, RootState } from "@/store/store";
import {
  addMasterData,
  fetchMasterData,
  updateMasterData,
  setSearchQuery,
  toggleMasterDataStatus,
} from "@/store/workspace_settings/customisation/masterListSlice";
import PageTitle from "@/components/ui/custom/page-title";
import { fieldsColumns } from "@/components/table/columns/masterlist/fieldColumns";
import { fieldsMaster } from "@/data/fields/masterlist/field";
import FormModal from "@/components/forms/FormModal";
import { DataTable } from "@/components/table/Datatable";
import ConfirmationModal from "@/components/ui/custom/confirmation-modal";
import { handleError } from "@/utils/shared.utils";
import { OptionsInput } from "@/features/form-fields/components/OptionsInput";
import { getRequest } from "@/utils/api-functions";
import { Skeleton } from "@/components/ui/skeleton";
import { FormRenderer } from "@/components/forms/FormRenderer";
import { Field } from "@/data/interfaces/shared.interface";
import { usePermissions } from "@/routes/context/PermissionContext";
import { actionPermissions } from "@/routes/constants/permissionRouteMapping";
import { toastApi } from "@/components/toast/ToastProvider";

type Option = {
  id?: string;
  name: string;
  is_active?: boolean;
};

const showOptionsInput = [
  "DROPDOWN SINGLE",
  "DROPDOWN MULTI",
  "RADIO",
  "CHECKBOX SINGLE",
  "CHECKBOX MULTI",
];

export const DEBOUNCE_DELAY = 300;
const FormSkeleton = () => (
  <div className="space-y-8 p-1">
    <div className="grid gap-6">
      <div className="space-y-2">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-9 w-full" />
      </div>
      <div className="space-y-2">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-9 w-full" />
      </div>
    </div>

    <div className="space-y-3 pt-4">
      <Skeleton className="h-4 w-32" />
      <div className="space-y-2">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="flex items-center gap-2">
            <Skeleton className="h-10 flex-grow rounded-md" />
            <Skeleton className="h-10 w-10 rounded-md" />
          </div>
        ))}
      </div>
      <Skeleton className="h-9 w-32" />
    </div>
  </div>
);

const Fields: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const masterKey = "Fields";
  const { hasPermission } = usePermissions();
  const { data, paginationInfo, activeSearchQuery, loading } = useSelector(
    (state: RootState) => ({
      data: state.masterList.data.Fields || [],
      paginationInfo: state.masterList.paginationInfo.Fields,
      activeSearchQuery: state.masterList.searchQueries.Fields || "",
      loading: state.masterList.loading,
    })
  );

  const [formModalOpen, setFormModalOpen] = useState(false);
  const [updateRowData, setUpdateRowData] = useState<any>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isViewMode, setIsViewMode] = useState(false);
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [dataToToggle, setDataToToggle] = useState<any | null>(null);
  const [searchInput, setSearchInput] = useState(activeSearchQuery);
  const [debouncedSearch] = useDebounce(searchInput, DEBOUNCE_DELAY);
  const [isFetchingDetails, setIsFetchingDetails] = useState(false);

  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });

  const canWrite = hasPermission(actionPermissions.MANAGE_MASTER_LIST);

  const {
    register,
    handleSubmit,
    control,
    reset,
    getValues,
    setValue,
    formState: { errors, dirtyFields },
  } = useForm({
    defaultValues: {
      name: "",
      type: "",
      options: [] as Option[],
    },
  });

  const typeValue = useWatch({ control, name: "type" });

  useEffect(() => {
    if (debouncedSearch !== activeSearchQuery) {
      dispatch(
        setSearchQuery({ key: "Fields", query: debouncedSearch || null })
      );
      setPagination((prev) => ({ ...prev, pageIndex: 0 }));
    }
  }, [debouncedSearch, dispatch, activeSearchQuery]);

  useEffect(() => {
    dispatch(
      fetchMasterData({
        key: "Fields",
        page: pagination.pageIndex + 1,
        limit: pagination.pageSize,
        q: activeSearchQuery,
      })
    );
    if (searchInput !== activeSearchQuery) {
      setSearchInput(activeSearchQuery);
    }
  }, [dispatch, pagination.pageIndex, pagination.pageSize, activeSearchQuery]);

  const pageCount = paginationInfo?.totalPages ?? -1;
  const totalRecords = paginationInfo?.totalRecords ?? 0;

  const computedFields = useMemo<Field[]>(() => {
    return fieldsMaster.filter(
      (field) => field.name !== "options" && field.name !== "rawOptions"
    );
  }, []);

  const shouldShowOptions = typeValue && showOptionsInput.includes(typeValue);

  useEffect(() => {
    if (!shouldShowOptions) {
      setValue("options", [], { shouldValidate: false, shouldDirty: false });
    }
  }, [shouldShowOptions, setValue]);

  const onSubmit = async (formData: {
    name: string;
    type: string;
    options: Option[];
  }) => {
    if (isSubmitting) return;

    const validationErrors: string[] = [];
    if (!formData.name?.trim()) validationErrors.push("Field Name is required");
    if (!formData.type?.trim()) validationErrors.push("Field Type is required");

    if (shouldShowOptions) {
      if (!formData.options || formData.options.length < 1) {
        validationErrors.push("Options are required for this field type");
      } else if (formData.options.some((opt) => !opt.name?.trim())) {
        validationErrors.push("All options must have a name.");
      }
    }

    if (validationErrors.length > 0) {
      validationErrors.forEach((error) => toastApi.error(error));
      return;
    }

    setIsSubmitting(true);

    try {
      let payload: any = {};

      if (updateRowData) {
        if (dirtyFields.name) {
          payload.name = formData.name.trim();
        }
        if (dirtyFields.type) {
          payload.type = formData.type.trim();
        }
        if (shouldShowOptions && dirtyFields.options) {
          const originalOptions = new Map<string, Option>(
            (updateRowData.options || []).map((opt: Option) => [opt.id!, opt])
          );

          payload.options = formData.options.map((currentOption) => {
            if (currentOption.id) {
              const originalOption = originalOptions.get(currentOption.id);
              const optionPayload: {
                id: string;
                name: string;
                is_active?: boolean;
              } = {
                id: currentOption.id,
                name: currentOption.name,
              };
              if (
                originalOption &&
                originalOption?.is_active !== currentOption.is_active
              ) {
                optionPayload.is_active = currentOption.is_active;
              }
              return optionPayload;
            }
            return { name: currentOption.name };
          });
        }

        const response = await dispatch(
          updateMasterData({
            key: masterKey,
            id: updateRowData.id,
            payload,
          })
        ).unwrap();
        toastApi.success(response.message || "Data updated successfully");
      } else {
        payload = {
          name: formData.name.trim(),
          type: formData.type.trim(),
        };
        if (shouldShowOptions) {
          payload.options = formData.options
            .map((opt) => opt.name)
            .filter(Boolean);
        }

        const response = await dispatch(
          addMasterData({ key: masterKey, payload })
        ).unwrap();
        toastApi.success(response.message || "Data added successfully");
      }

      handleClose();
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
    reset({ name: "", type: "", options: [] });
    setUpdateRowData(null);
    setIsViewMode(false);
    setFormModalOpen(true);
  };

  const handleClose = () => {
    setFormModalOpen(false);
    reset({ name: "", type: "", options: [] });
    setUpdateRowData(null);
    setIsViewMode(false);
  };
  const handleRequestToggleConfirmation = (data: any) => {
    setDataToToggle(data);
    setIsConfirmModalOpen(true);
  };
  const handleCancelToggle = () => {
    setIsConfirmModalOpen(false);
    setDataToToggle(null);
  };
  const fetchFieldDetails = useCallback(
    async (fieldId: string) => {
      setIsFetchingDetails(true);
      try {
        const response = await getRequest(`/field/${fieldId}`);
        const detailedData = response.data.data;
        reset({
          ...detailedData,
          options: detailedData.options || [],
        });
        setUpdateRowData(detailedData);
      } catch (error) {
        handleError(error);
      } finally {
        setIsFetchingDetails(false);
      }
    },
    [reset]
  );

  const openEditModal = async (row: any) => {
    setFormModalOpen(true);
    setIsViewMode(false);
    await fetchFieldDetails(row.id);
  };

  const columns = useMemo(
    () =>
      fieldsColumns({
        handleUpdate: openEditModal,
        requestToggleConfirmation: handleRequestToggleConfirmation,
        canWrite: canWrite,
      }),
    [hasPermission]
  );

  const handleSearchInputChange = useCallback((query: string) => {
    setSearchInput(query);
  }, []);

  return (
    <div className="flex flex-col h-full px-2 lg:max-w-[85%] mx-auto">
      <PageTitle>Fields</PageTitle>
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
            addNewButtonLabel: `New ${masterKey.replace(
              /([a-z])([A-Z])/g,
              "$1 $2"
            )}`,
          }),
        }}
      />
      {formModalOpen && (
        <FormModal
          onClose={handleClose}
          title={
            isViewMode
              ? "View Field"
              : `${updateRowData ? "Update" : "Add"} Field`
          }
          onSave={handleSubmit(onSubmit)}
          updateMode={Boolean(updateRowData)}
          viewMode={isViewMode}
          sheetModal={true}
        >
          {isFetchingDetails ? (
            <FormSkeleton />
          ) : (
            <div className="">
              <FormRenderer
                fields={computedFields}
                register={register}
                control={control}
                errors={errors}
                getValues={getValues}
                viewMode={isViewMode}
              />
              <div className="mt-4">
                {shouldShowOptions && !isViewMode && (
                  <Controller
                    name="options"
                    control={control}
                    rules={{
                      validate: (value: Option[] | undefined | null) => {
                        if (!value || value.length === 0) {
                          return "Options are required for this field type.";
                        }
                        if (value.some((opt) => !opt.name?.trim())) {
                          return "All options must have a non-empty name.";
                        }
                        return true;
                      },
                    }}
                    render={({ field, fieldState: { error } }) => (
                      <OptionsInput
                        name={field.name}
                        setValue={setValue}
                        getValues={getValues}
                        error={error}
                        required={true}
                        label="Field Options"
                        optionsAsObjects={true}
                        updateMode={Boolean(updateRowData)}
                        onSuccessfulToggle={() => {
                          if (updateRowData?.id)
                            fetchFieldDetails(updateRowData.id);
                        }}
                      />
                    )}
                  />
                )}
                {shouldShowOptions && isViewMode && (
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-700">
                      Options
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {getValues("options")?.map(
                        (opt: Option, index: number) => (
                          <span
                            key={index}
                            className="px-3 py-1 text-sm bg-gray-200 rounded-full"
                          >
                            {opt.name}
                          </span>
                        )
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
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

export default Fields;
