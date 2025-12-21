import React, { useState, useCallback, useMemo } from "react";
import { PaginationState } from "@tanstack/react-table";
import { useDebounce } from "use-debounce";
import { useForm } from "react-hook-form";
import PageTitle from "@/components/ui/custom/page-title";
import AlertMessage from "@/components/ui/custom/alert";
import { DataTable } from "@/components/table/Datatable";
import FormModal from "@/components/forms/FormModal";
import ConfirmationModal from "@/components/ui/custom/confirmation-modal";
import PageLoader from "@/components/ui/custom/page-loader";
import { emailTemplatesColumns } from "@/components/table/columns/email/emailTemplatesColumns";
import { emailTemplateFormFields } from "@/data/fields/workspace-settings/email-template.fields";
import { DEBOUNCE_DELAY } from "../customization/masterlist/Fields";
import {
  useGetEmailTemplatesQuery,
  useGetTemplateTypesQuery,
  useGetPlaceholdersQuery,
  useAddEmailTemplateMutation,
  useUpdateEmailTemplateMutation,
  useToggleEmailTemplateStatusMutation,
  useLazyGetEmailTemplateQuery,
  EmailTemplate,
} from "@/store/workspace_settings/email/emailTemplatesApiSlice";
import { FormRenderer } from "@/components/forms/FormRenderer";
import { usePermissions } from "@/routes/context/PermissionContext";
import { actionPermissions } from "@/routes/constants/permissionRouteMapping";
import { toastApi } from "@/components/toast/ToastProvider";

interface EmailTemplateFormData {
  template_type: string;
  subject: string;
  body: string;
  placeholders?: string[];
  is_active?: boolean;
}

const EmailTemplates: React.FC = () => {
  const { hasPermission } = usePermissions();
  const [formModalOpen, setFormModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [updateRowData, setUpdateRowData] = useState<EmailTemplate | null>(
    null
  );
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [templateToToggle, setTemplateToToggle] =
    useState<EmailTemplate | null>(null);
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch] = useDebounce(searchInput, DEBOUNCE_DELAY);
  const [selectedTemplateType, setSelectedTemplateType] = useState("");
  const canWrite = hasPermission(actionPermissions.MANAGE_EMAIL_TEMPLATES);
  const {
    register,
    handleSubmit,
    control,
    reset,
    watch,
    // setValue,
    getValues,
    formState: { errors },
  } = useForm<EmailTemplateFormData>();

  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });

  // API Queries
  const {
    data: templatesResponse,
    isLoading: isLoadingTemplates,
    isFetching: isFetchingTemplates,
  } = useGetEmailTemplatesQuery({
    page: pagination.pageIndex + 1,
    limit: pagination.pageSize,
    search: debouncedSearch || undefined,
  });

  const { data: templateTypesResponse } = useGetTemplateTypesQuery();

  const { data: placeholdersResponse } = useGetPlaceholdersQuery(
    selectedTemplateType,
    {
      skip: !selectedTemplateType,
    }
  );
  const [getEmailTemplate] = useLazyGetEmailTemplateQuery();

  // API Mutations
  const [addEmailTemplate, { isLoading: isAddingTemplate }] =
    useAddEmailTemplateMutation();
  const [updateEmailTemplate, { isLoading: isUpdatingTemplate }] =
    useUpdateEmailTemplateMutation();
  const [toggleEmailTemplateStatus] = useToggleEmailTemplateStatusMutation();

  const templates = templatesResponse?.data ?? [];
  const paginationInfo = templatesResponse?.pagination;
  const pageCount = paginationInfo?.totalPages ?? -1;
  const totalRecords = paginationInfo?.totalRecords ?? 0;
  const templateTypes = templateTypesResponse?.data ?? [];
  const placeholders = placeholdersResponse?.data;

  // Watch template type changes
  const watchedTemplateType = watch("template_type");

  React.useEffect(() => {
    if (watchedTemplateType && watchedTemplateType !== selectedTemplateType) {
      setSelectedTemplateType(watchedTemplateType);
    }
  }, [watchedTemplateType, selectedTemplateType]);

  // Extract placeholders from body content
  const extractPlaceholdersFromBody = (body: string): string[] => {
    const placeholderRegex = /\{\{\s*([^}]+)\s*\}\}/g;
    const matches = [];
    let match;
    while ((match = placeholderRegex.exec(body)) !== null) {
      matches.push(match[1].trim());
    }
    return [...new Set(matches)]; // Remove duplicates
  };

  const handleSave = useCallback(
    async (data: EmailTemplateFormData) => {
      if (isSubmitting) return;

      const validationErrors: string[] = [];
      if (!data.template_type) {
        validationErrors.push("Template type is required");
      }
      if (!data.subject || data.subject.trim() === "") {
        validationErrors.push("Subject is required");
      }
      if (!data.body || data.body.trim() === "") {
        validationErrors.push("Body is required");
      }

      if (validationErrors.length > 0) {
        toastApi.error(validationErrors.join("\n"));
        return;
      }

      try {
        setIsSubmitting(true);

        // Extract placeholders from body
        const extractedPlaceholders = extractPlaceholdersFromBody(data.body);

        const formattedData = {
          template_type: data.template_type,
          subject: data.subject.trim(),
          body: data.body,
          placeholders: extractedPlaceholders,
        };

        if (updateRowData) {
          const response = await updateEmailTemplate({
            id: updateRowData.id,
            ...formattedData,
            is_active: data.is_active ?? true,
          }).unwrap();
          toastApi.success(
            response?.message || "Template updated successfully"
          );
        } else {
          const response = await addEmailTemplate(formattedData).unwrap();
          toastApi.success(response?.message || "Template added successfully");
        }

        closeAddModal();
      } catch (err: any) {
        toastApi.error(
          err?.data?.message || err?.message || "Failed to save template"
        );
      } finally {
        setIsSubmitting(false);
      }
    },
    [isSubmitting, updateRowData, addEmailTemplate, updateEmailTemplate]
  );

  const toggleStatus = useCallback(async () => {
    if (!templateToToggle || isSubmitting) return;

    try {
      setIsSubmitting(true);
      const response = await toggleEmailTemplateStatus({
        ids: [templateToToggle.id],
      }).unwrap();
      toastApi.success(response?.message || "Status updated successfully");
      setIsConfirmModalOpen(false);
      setTemplateToToggle(null);
    } catch (err: any) {
      toastApi.error(
        err?.data?.message || err?.message || "Failed to update status"
      );
    } finally {
      setIsSubmitting(false);
    }
  }, [templateToToggle, isSubmitting, toggleEmailTemplateStatus]);

  const openAddModal = useCallback(() => {
    reset({});
    setUpdateRowData(null);
    setSelectedTemplateType("");
    setFormModalOpen(true);
  }, [reset]);

  const openEditModal = useCallback(
    async (rowData: EmailTemplate) => {
      try {
        const templateData = await getEmailTemplate(rowData.id).unwrap();
        reset({
          ...templateData.data,
          body: templateData.data.body ?? "",
        });
        setUpdateRowData(templateData.data);
        setSelectedTemplateType(templateData.data.template_type);
        setFormModalOpen(true);
      } catch (error) {
        console.error("Failed to fetch template data:", error);
        toastApi.error("Failed to load template data");
      }
    },
    [reset, getEmailTemplate]
  );

  const closeAddModal = useCallback(() => {
    setFormModalOpen(false);
    setUpdateRowData(null);
    setSelectedTemplateType("");
    reset({});
  }, [reset]);

  const handleRequestToggleConfirmation = useCallback(
    (template: EmailTemplate) => {
      setTemplateToToggle(template);
      setIsConfirmModalOpen(true);
    },
    []
  );

  const handleCancelConfirmation = useCallback(() => {
    setIsConfirmModalOpen(false);
    setTemplateToToggle(null);
  }, []);

  const handleSearchInputChange = useCallback((query: string) => {
    setSearchInput(query);
  }, []);

  const onSubmit = useCallback(
    (data: EmailTemplateFormData) => {
      handleSave(data);
    },
    [handleSave]
  );

  const columns = useMemo(
    () =>
      emailTemplatesColumns({
        handleUpdate: openEditModal,
        requestToggleConfirmation: handleRequestToggleConfirmation,
        canWrite: canWrite,
      }),
    [openEditModal, handleRequestToggleConfirmation, hasPermission]
  );

  const formFields = useMemo(
    () =>
      emailTemplateFormFields({
        templateTypes,
        placeholders,
        selectedTemplateType,
      }),
    [templateTypes, placeholders, selectedTemplateType]
  );

  const alert = {
    type: "primary" as const,
    message:
      "Email templates help standardize communication across your organization. Create templates for different scenarios and customize them with dynamic placeholders.",
  };

  if (isLoadingTemplates && templates.length === 0) {
    return <PageLoader />;
  }

  return (
    <div className="flex flex-col h-full px-2 lg:max-w-[85%] mx-auto">
      <PageTitle>Email Templates</PageTitle>
      <AlertMessage variant="primary" className="mt-2">
        Email templates help standardize communication across your organization.
        Create templates for different scenarios and customize them with dynamic
        placeholders.
      </AlertMessage>
      <div className="flex-1 flex flex-col min-h-0">
        <DataTable
          data={templates}
          columnConfig={{
            columns,
          }}
          paginationConfig={{
            pagination,
            onPaginationChange: setPagination,
            pageCount,
            totalRecords,
          }}
          searchConfig={{
            searchQuery: searchInput,
            onSearchChange: handleSearchInputChange,
          }}
          toolbarConfig={{
            ...(canWrite && {
              handleAddNew: openAddModal,
              addNewButtonLabel: "Add Email Template",
            }),
          }}
          isLoading={isLoadingTemplates || isFetchingTemplates}
        />
      </div>

      {/* Add/Edit Modal */}
      {formModalOpen && (
        <FormModal
          title={updateRowData ? "Update Email Template" : "Add Email Template"}
          onClose={closeAddModal}
          onSave={handleSubmit(onSubmit)}
          updateMode={Boolean(updateRowData)}
          sheetModal={false}
          isSubmitting={isSubmitting || isAddingTemplate || isUpdatingTemplate}
        >
          <div className={`lg:max-w-[85%] py-10 mx-auto `}>
            <h1 className="text-3xl font-semibold mb-5">
              {updateRowData ? "Update Email Template" : "Add Email Template"}
            </h1>
            {alert && (
              <AlertMessage variant="primary" className="mb-5">
                {alert.message}
              </AlertMessage>
            )}
            <FormRenderer
              fields={formFields}
              register={register}
              control={control}
              errors={errors}
              getValues={getValues}
              updateRowData={updateRowData}
            />
          </div>
        </FormModal>
      )}

      {/* Confirmation Modal */}
      {isConfirmModalOpen && templateToToggle && (
        <ConfirmationModal
          open={isConfirmModalOpen}
          onOpenChange={(open) => {
            if (!open) handleCancelConfirmation();
          }}
          title={"Toggle Template Status"}
          description={`Are you sure you want to mark template "${
            templateToToggle.template_type
          }" as ${templateToToggle.is_active ? "Inactive" : "Active"}?`}
          onConfirm={toggleStatus}
          onCancel={handleCancelConfirmation}
          isConfirming={isSubmitting}
          confirmText={"Toggle"}
        />
      )}
    </div>
  );
};

export default EmailTemplates;
