import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { useParams } from "react-router-dom";
import { toastApi } from "@/components/toast/ToastProvider";
import { Option } from "@/components/ui/custom/search-select";
import { ProductKey } from "@/data/enums/shared.enums";
import { fieldTypeMapping } from "@/features/case-management/utils/create-case.utils";
import { normalizeFieldValue } from "@/features/case-management/utils/view-case.utils";
import { FormType } from "@/pages/request-management/CreateRequestManagementCase";
import { useGetRequestByIdQuery } from "@/store/request-management/requestManagementApiSlice";
import { getRequest, postFormDataRequest } from "@/utils/api-functions";
import { handleError } from "@/utils/shared.utils";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "@/store/store";
import { fetchUser } from "@/store/auth/authSlice";

export const useRequestManagementCase = () => {
  const id = useParams().requestId;
  const requestResponse = useGetRequestByIdQuery({ id: id! });
  const requestData = requestResponse?.data?.data;

  const [modalStates, setModalStates] = useState({
    submitRequest: false,
    auditLogs: false,
    imageAuditLogs: false,
    workflowAuditLogs: false,
  });
  const dispatch = useDispatch<AppDispatch>();
  const [formFields, setFormFields] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [requestTypes, setRequestTypes] = useState<FormType[]>([]);
  const [requestTypeOptions, setRequestTypeOptions] = useState<Option[]>([]);
  const [selectedTypeId, setSelectedTypeId] = useState<string>("");
  const [transformedFields, setTransformedFields] = useState<any[]>([]);
  const fileInputRefs = useRef<Record<string, HTMLInputElement | null>>({});
  const originalValuesRef = useRef<Record<string, any>>({});
  const formId =
    requestTypes.find((type) => type.id === selectedTypeId)?.forms?.[0]?.id ||
    "";
  const formSubmissionId = requestData?.form_submission?.[0]?.id;
  const requestId = useMemo(() => requestData?.id, [requestData]);
  const user = useSelector((state: RootState) => state.auth.user);
  const isCancellingRef = useRef(false);

  useEffect(() => {
    if (user === undefined) {
      dispatch(fetchUser());
    }
  }, [dispatch, user]);

  const fieldsDisabled =
    !user?.id ||
    !["UNSUBMITTED", "RECALLED", "SENT_BACK"].includes(
      requestData?.status || ""
    ) ||
    requestData?.created?.id !== user?.id;

  const {
    register,
    control,
    setValue,
    getValues,
    watch,
    reset,
    setError,
    clearErrors,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<any>({
    defaultValues: { fields: {} },
    mode: "onChange",
  });

  const watchedValues = watch();

  const fetchFormData = async () => {
    try {
      const individualRes = await getRequest(
        `/individual-form-submission/${requestData?.form_submission[0]?.id}`
      );
      const pages = individualRes?.data?.data?.pages || [];
      if (!pages.length || !pages[0].formFields) {
        setLoading(false);
        return;
      }
      setLoading(false);
      setFormFields(pages[0].formFields);
    } catch (error) {
      handleError(error);
    }
  };

  const fetchRequestTypes = async () => {
    try {
      const response = await getRequest(
        `/form-type/get-forms/list?productKey=${ProductKey.LM_SENTINEL}`
      );
      const types = response?.data?.data || [];
      setRequestTypes(types);
      const options: Option[] = types.map((type: FormType) => ({
        id: type.id,
        name: type.name,
        label: type.name,
        value: type.id,
      }));
      setRequestTypeOptions(options);
    } catch (error) {
      handleError(error);
    }
  };

  useEffect(() => {
    if (requestData) {
      fetchFormData();
    }
  }, [requestData]);

  useEffect(() => {
    if (!formFields?.length) return;
    const fields = formFields.map((field: any) => {
      if (!field.field) return { ...field, type: "section", gridCols: 4 };
      return {
        ...field,
        gridCols: 4,
        disabled: false,
        type: fieldTypeMapping[field.field.type] || "text",
        submittedValue: field.submittedValue ?? "",
        form_field_submission_restriction:
          field.form_field_submission_restriction,
        options: (field.field.options || []).map((option: any) => ({
          id: option.id,
          value: option.id,
          label: option.name,
          name: option.name,
        })),
      };
    });

    setTransformedFields(fields);
    const formValues: Record<string, any> = {};
    fields.forEach((f) => {
      if (f.submittedValue !== undefined && f.submittedValue !== null) {
        formValues[f.id] = f.submittedValue;
      }
    });
    originalValuesRef.current = formValues;
    reset({ fields: formValues });
  }, [formFields]);

  useEffect(() => {
    if (requestData?.form_type?.id) {
      setSelectedTypeId(requestData.form_type.id);
      fetchRequestTypes();
    }
  }, [requestData]);

  const handleCancel = () => {
    isCancellingRef.current = true;
    reset(
      { fields: originalValuesRef.current },
      { keepDirty: false, keepTouched: false }
    );
    setTimeout(() => {
      isCancellingRef.current = false;
    }, 0);
  };

  const handleSaveFormFields = useCallback(
    async (payload: any) => {
      try {
        const formData = new FormData();
        formData.append("formFields", JSON.stringify(payload.formFields || []));
        formData.append("form_id", formId);

        const response = await postFormDataRequest(
          `/update-form-submission/${formSubmissionId}`,
          formData,
          undefined,
          "PUT"
        );

        if (response.success) {
          toastApi.success("Form fields saved successfully!");
          await fetchFormData();
          return true;
        } else {
          toastApi.error(response.error || "Failed to save form fields.");
          return false;
        }
      } catch (error) {
        handleError(error);
        return false;
      }
    },
    [formSubmissionId, formId]
  );

  const handleSave = async () => {
    const currentValues = getValues("fields");
    const changedFields = transformedFields.filter(
      (f) => f.id in currentValues
    );

    const transformedFormFields = changedFields
      .map((field: any) =>
        normalizeFieldValue(field, currentValues?.[field.id], {})
      )
      .filter(Boolean);

    const payload = {
      form_id: formId,
      formFields: transformedFormFields,
    };

    const success = await handleSaveFormFields(payload);

    if (success) {
      const savedValues = getValues("fields");
      reset({ fields: savedValues });
    }
  };

  const openSubmitRequestModal = () =>
    setModalStates((p) => ({ ...p, submitRequest: true }));
  const openAuditLogsModal = () =>
    setModalStates((p) => ({ ...p, auditLogs: true }));
  const openImageAuditLogsModal = () =>
    setModalStates((p) => ({ ...p, imageAuditLogs: true }));
  const openWorkflowAuditLogsModal = () =>
    setModalStates((p) => ({ ...p, workflowAuditLogs: true }));
  const closeSubmitRequestModal = () =>
    setModalStates((p) => ({ ...p, submitRequest: false }));
  const closeAuditLogsModal = () =>
    setModalStates((p) => ({ ...p, auditLogs: false }));
  const closeImageAuditLogsModal = () =>
    setModalStates((p) => ({ ...p, imageAuditLogs: false }));
  const closeWorkflowAuditLogsModal = () =>
    setModalStates((p) => ({ ...p, workflowAuditLogs: false }));

  return {
    requestData,
    loading,
    modalStates,
    fieldsDisabled,
    isCancellingRef,
    requestTypeOptions,
    selectedTypeId,
    requestId,
    transformedFields,
    isDirty,
    register,
    control,
    setValue,
    getValues,
    errors,
    setError,
    clearErrors,
    watchedValues,
    fileInputRefs,
    openSubmitRequestModal,
    openAuditLogsModal,
    openImageAuditLogsModal,
    openWorkflowAuditLogsModal,
    closeSubmitRequestModal,
    closeAuditLogsModal,
    closeImageAuditLogsModal,
    closeWorkflowAuditLogsModal,
    setSelectedTypeId,
    handleCancel,
    handleSave,
    handleSubmit,
    fetchFormData,
  };
};
