import { useCallback, useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { useLocation, useParams } from "react-router-dom";
import { AppDispatch } from "@/store/store";
import { fetchMasterDataUnpaginated } from "@/store/workspace_settings/customisation/masterListSlice";
import { setFormName } from "@/store/sidebar/navigationSlice";
import {
  deleteRequest,
  getRequest,
  postRequest,
  putRequest,
} from "@/utils/api-functions";
import {
  FormData,
  FormField,
  FieldProperties,
} from "../types/form-details.types";
import { handleError } from "@/utils/shared.utils";
import { toastApi } from "@/components/toast/ToastProvider";
import { useDeleteFormMutation } from "@/store/workspace_settings/form-fields/formsApiSlice";
import { FormFieldType } from "@/data/enums/form-fields.enums";

export const useFormDetails = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { id } = useParams();
  const { search } = useLocation();
  const queryParams = new URLSearchParams(search);
  const productType = queryParams.get("product_type");
  const [formData, setFormData] = useState<FormData>({} as FormData);
  const [selectedFormFields, setSelectedFormFields] = useState<FormField[]>([]);
  const [loading, setLoading] = useState(true);
  const [isUpdatingSelection, setIsUpdatingSelection] = useState(false);
  const [pageId, setPageId] = useState<string | null>(null);

  const [deleteForm] = useDeleteFormMutation();

  const fetchFormData = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    try {
      const response = await getRequest(`/forms/${id}`);
      if (response.success) {
        setFormData(response.data.data);
        dispatch(setFormName(response.data.data.name));
        setPageId(response.data.data.pages[0]?.id || null);
        const formFields = response.data.data.pages[0]?.formFields || [];
        const compareFields = (fieldA: FormField, fieldB: FormField) => {
          const sequenceDiff = fieldA.sequence_order - fieldB.sequence_order;
          if (sequenceDiff !== 0) return sequenceDiff;
          return (
            new Date(fieldA.updated_at).getTime() -
            new Date(fieldB.updated_at).getTime()
          );
        };
        const sortedFormFields = [...formFields].sort(compareFields);
        setSelectedFormFields(sortedFormFields);
      } else {
        toastApi.error(response.error?.message || "An unknown error occurred.");
      }
    } catch (error) {
      handleError(error);
    } finally {
      setLoading(false);
    }
  }, [id, dispatch]);

  const addFieldToForm = async (
    masterFieldId: string,
    name: string,
    sequence?: number,
    properties?: FieldProperties,
    formFieldType: FormFieldType = FormFieldType.FIELD
  ) => {
    const newOrder =
      sequence ??
      (selectedFormFields.length > 0
        ? Math.max(...selectedFormFields.map((f) => f.sequence_order)) + 1
        : 1);

    const payload: any = {
      page_id: formData.pages[0].id,
      field_id: masterFieldId,
      name: name,
      sequence_order: newOrder,
      form_field_type: formFieldType,
    };

    if (properties) {
      const validationRules: { [key: string]: any } = {};
      if (properties.isMandatory) validationRules.mandatory = true;
      if (properties.disable) validationRules.disable = true;
      if (Object.keys(validationRules).length > 0) {
        payload.validation_rules = validationRules;
      }
      if (properties.enableQuickAdd) {
        payload.isQuickAddEnabled = true;
      }
      if (properties.isInternalFormField) {
        payload.is_internal_form_field = true;
      }
    }

    payload.is_internal_form_field = properties?.isInternalFormField || false;

    const response = await postRequest("/forms/formfields", payload);
    if (response.success) {
      toastApi.success(`Field "${name}" added successfully.`);
      await fetchFormData();
    } else {
      throw new Error(response.error?.message || "Failed to add field.");
    }
  };

  const handleDeleteFormField = async (
    instanceId: string
  ): Promise<boolean> => {
    if (isUpdatingSelection) return false;
    setIsUpdatingSelection(true);
    try {
      const response = await deleteRequest(`/forms/formFields/${instanceId}`);
      if (response.success) {
        toastApi.success("Field Removed successfully.");
        await fetchFormData();
        return true;
      } else {
        throw new Error(response.error?.message || "Failed to remove field.");
      }
    } catch (error: any) {
      handleError(error);
      return false;
    } finally {
      setIsUpdatingSelection(false);
    }
  };

  const handleDeleteSubForm = async (subFormId: string) => {
    try {
      await deleteForm(subFormId).unwrap();
      toastApi.success("Sub-form deleted successfully.");
    } catch (error) {
      handleError(error);
    }
  };

  const handleReorderFormField = async (movedId: string, targetId: string) => {
    const targetField = selectedFormFields.find((f) => f.id === targetId);
    if (!targetField) return;
    const targetIndex = selectedFormFields.findIndex((f) => f.id === targetId);

    try {
      const payload = {
        id: movedId,
        sequence_order: targetIndex === 0 ? 1 : targetField.sequence_order,
      };

      const response = await putRequest("/forms/formfields/reorder", payload);
      if (response.success) {
        toastApi.success("Field order updated.");
        await fetchFormData();
      } else {
        throw new Error(response.error?.message || "Failed to reorder fields.");
      }
    } catch (error: any) {
      handleError(error);
    }
  };

  const handleSaveSection = async (currentOrder: number, title: string) => {
    if (!title?.trim()) {
      toastApi.error("Title cannot be empty.");
      return;
    }
    if (!formData?.pages?.[0]?.id) {
      toastApi.error("Cannot save title: Page information missing.");
      return;
    }

    const payload = {
      page_id: formData.pages[0].id,
      name: title.trim(),
      sequence_order: currentOrder + 1,
      is_internal_form_field: false,
      form_field_type: FormFieldType.SECTION,
    };

    try {
      const response = await postRequest("/forms/formfields", payload);
      if (response.success) {
        toastApi.success("Section saved successfully.");
        await fetchFormData();
      } else {
        toastApi.error(
          response.error?.message || "Failed to save subform title."
        );
      }
    } catch (error) {
      handleError(error);
    }
  };

  const handleSaveSubForm = async (data: {
    name: string;
    description: string;
    sequenceOrder: number;
  }): Promise<boolean> => {
    if (!data.name?.trim()) {
      toastApi.error("Subform name cannot be empty.");
      return false;
    }

    const payload = {
      parent_page_id: formData?.pages?.[0]?.id,
      product_key: productType,
      name: data.name.trim(),
      ...(data.description?.trim() && { description: data.description.trim() }),
      ...(data.sequenceOrder != null && { sequence_order: data.sequenceOrder }),
    };

    try {
      const response = await postRequest("/sub-forms", payload);
      if (response.success) {
        toastApi.success("Subform created successfully.");
        await fetchFormData();
        return true;
      } else {
        toastApi.error(response.error?.message || "Failed to create subform.");
        return false;
      }
    } catch (error) {
      handleError(error);
      return false;
    }
  };

  const handleToggleActiveStatus = async (
    formFieldId: string,
    currentState: boolean
  ) => {
    try {
      const nextState = !currentState;

      const payload = {
        id: formFieldId,
        is_active: nextState,
      };

      const response = await putRequest(
        `/forms/formfields/${formFieldId}`,
        payload
      );

      if (response.success) {
        toastApi.success(
          response?.data?.message || `Field Status changed successfully.`
        );
        await fetchFormData();
      } else {
        toastApi.error(
          response.error?.message || "Failed to update field status."
        );
      }
    } catch (error: any) {
      handleError(error);
    }
  };

  const updateFieldProperty = async (
    formFieldId: string,
    payload: Record<string, any>,
    successMessage: string
  ) => {
    try {
      const response = await putRequest(`/forms/formfields/${formFieldId}`, {
        id: formFieldId,
        ...payload,
      });
      console.log(response);

      if (response.success) {
        toastApi.success(successMessage);
        await fetchFormData();
      } else {
        toastApi.error(response.error?.message || "Failed to update field.");
      }
    } catch (err) {
      handleError(err);
    }
  };

  const handleQuickViewToggle = (id: string, value: boolean) =>
    updateFieldProperty(id, { is_quick_view: value }, "Quick View updated");

  const handleMandatoryToggle = (id: string, value: boolean) =>
    updateFieldProperty(
      id,
      { validation_rules: { mandatory: value } },
      "Mandatory updated"
    );

  const handleQuickAddToggle = (id: string, value: boolean) =>
    updateFieldProperty(id, { isQuickAddEnabled: value }, "Quick Add updated");

  useEffect(() => {
    fetchFormData();
  }, [fetchFormData]);

  useEffect(() => {
    dispatch(fetchMasterDataUnpaginated({ key: "Fields" }));
  }, [dispatch]);

  return {
    formData,
    selectedFormFields,
    loading,
    isUpdatingSelection,
    pageId,
    fetchFormData,
    addFieldToForm,
    handleDeleteFormField,
    handleDeleteSubForm,
    handleReorderFormField,
    handleSaveSection,
    handleSaveSubForm,
    handleToggleActiveStatus,
    handleQuickViewToggle,
    handleMandatoryToggle,
    handleQuickAddToggle,
  };
};
