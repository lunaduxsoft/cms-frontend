import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import PageTitle from "@/components/ui/custom/page-title";
import { commonColumns } from "@/components/table/columns/masterlist/commonColumn";
import { formTypeFields } from "@/data/fields/masterlist/formType";
import { handleError } from "@/utils/shared.utils";
import PageLoader from "@/components/ui/custom/page-loader";
import ConfirmationModal from "@/components/ui/custom/confirmation-modal";
import { useDebounce } from "use-debounce";
import { PaginationState } from "@tanstack/react-table";
import { DataTable } from "@/components/table/Datatable";
import FormModal from "@/components/forms/FormModal";
import { FormRenderer } from "@/components/forms/FormRenderer";
import { usePermissions } from "@/routes/context/PermissionContext";
import { actionPermissions } from "@/routes/constants/permissionRouteMapping";
import { toastApi } from "@/components/toast/ToastProvider";
import {
  useGetFormTypesQuery,
  useAddFormTypeMutation,
  useUpdateFormTypeMutation,
  useToggleFormTypeStatusMutation,
} from "@/store/workspace_settings/masterlist/formTypeApiSlice";
import { ProductKey } from "@/data/enums/shared.enums";
import { FileText, ShieldCheck } from "lucide-react";
import TabButton from "@/components/ui/custom/tab-button";

const DEBOUNCE_DELAY = 500;

export const tabs = [
  {
    id: 1,
    key: ProductKey.FRAUD_SENTINEL,
    label: "Fraud Sentinel",
    icon: ShieldCheck,
  },
  {
    id: 2,
    key: ProductKey.LM_SENTINEL,
    label: "LM Sentinel",
    icon: FileText,
  },
];

const FormType: React.FC = () => {
  const { hasPermission } = usePermissions();
  const canWrite = hasPermission(actionPermissions.MANAGE_MASTER_LIST);

  const [formModalOpen, setFormModalOpen] = useState(false);
  const [updateRowData, setUpdateRowData] = useState<any>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [dataToToggle, setDataToToggle] = useState<any | null>(null);
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch] = useDebounce(searchInput, DEBOUNCE_DELAY);
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });

  const [activeTab, setActiveTab] = useState<ProductKey>(
    ProductKey.FRAUD_SENTINEL
  );

  const {
    register,
    handleSubmit,
    control,
    reset,
    getValues,
    formState: { errors },
  } = useForm<Record<string, string>>();

  // RTK Query hooks
  const {
    data: response,
    isLoading,
    isFetching,
  } = useGetFormTypesQuery({
    page: pagination.pageIndex + 1,
    limit: pagination.pageSize,
    search: debouncedSearch || null,
    filter: activeTab,
  });

  const [addFormType] = useAddFormTypeMutation();
  const [updateFormType] = useUpdateFormTypeMutation();
  const [toggleFormTypeStatus] = useToggleFormTypeStatusMutation();

  const data = response?.data || [];
  const paginationInfo = response?.pagination;
  const pageCount = paginationInfo?.totalPages ?? -1;
  const totalRecords = paginationInfo?.totalRecords ?? 0;

  useEffect(() => {
    setPagination((prev) => ({ ...prev, pageIndex: 0 }));
  }, [debouncedSearch]);

  const onSubmit = async (formData: Record<string, any>) => {
    const validationErrors: string[] = [];
    if (!formData.name?.trim()) {
      validationErrors.push("Name is required");
    }

    if (!updateRowData) {
      const isDuplicate = data.some(
        (item: any) =>
          item.name.toLowerCase() === formData.name.trim().toLowerCase()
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
      const payload: any = {
        name: formData.name.trim(),
        description: formData?.description?.trim(),
        product_key: activeTab,
      };

      if (updateRowData) {
        await updateFormType({
          id: updateRowData.id,
          ...payload,
        }).unwrap();
        toastApi.success("Form type updated successfully");
      } else {
        await addFormType(payload).unwrap();
        toastApi.success("Form type added successfully");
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
      setIsSubmitting(true);
      const result = await toggleFormTypeStatus({
        ids: [dataToToggle.id],
      }).unwrap();
      toastApi.success(result?.message || "Status updated successfully");
      setIsConfirmModalOpen(false);
      setDataToToggle(null);
    } catch (err: any) {
      handleError(err);
    } finally {
      setIsSubmitting(false);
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

  const handleRequestToggleConfirmation = (rowData: any) => {
    setDataToToggle(rowData);
    setIsConfirmModalOpen(true);
  };

  const handleCancelToggle = () => {
    setIsConfirmModalOpen(false);
    setDataToToggle(null);
  };

  const openEditModal = (rowData: any) => {
    reset({ ...rowData });
    setUpdateRowData(rowData);
    setFormModalOpen(true);
  };

  const columns = useMemo(
    () =>
      commonColumns({
        handleUpdate: openEditModal,
        requestToggleConfirmation: handleRequestToggleConfirmation,
        canWrite: canWrite,
      }),
    [canWrite]
  );

  const handleSearchInputChange = useCallback((query: string) => {
    setSearchInput(query);
  }, []);

  const loading = isLoading || isFetching;

  const ProductTypeTabs = () => {
    return (
      <div className="flex gap-3">
        {tabs.map((tab) => (
          <TabButton
            key={tab.id}
            label={tab.label}
            icon={<tab.icon size={16} />}
            isActive={activeTab === tab.key}
            onClick={() => setActiveTab(tab.key)}
          />
        ))}
      </div>
    );
  };

  return (
    <div className="flex flex-col h-full px-2 lg:max-w-[85%] mx-auto">
      <PageTitle>Form Type</PageTitle>
      {isLoading && !data.length ? (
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
            navContent: <ProductTypeTabs />,
            ...(canWrite && {
              handleAddNew: handleNewItem,
              addNewButtonLabel: "New Form Type",
            }),
          }}
          displayConfig={{ topBarClass: "p-0" }}
        />
      )}
      {formModalOpen && (
        <FormModal
          onClose={handleClose}
          title={`${updateRowData ? "Update" : "Add"} Form Type`}
          onSave={handleSubmit(onSubmit)}
          updateMode={Boolean(updateRowData)}
          sheetModal={true}
        >
          <div>
            <FormRenderer
              fields={formTypeFields}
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
              Are you sure you want to mark form type{" "}
              <strong>{dataToToggle.name}</strong> as{" "}
              <strong>{dataToToggle.is_active ? "Inactive" : "Active"}</strong>?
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

export default FormType;
