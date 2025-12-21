import React, { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import FormModal from "@/components/forms/FormModal";
import SearchSelect, { Option } from "@/components/ui/custom/search-select";
import { Label } from "@/components/ui/label";
import { ProductKey } from "@/data/enums/shared.enums";
import { getRequest } from "@/utils/api-functions";
import { handleError } from "@/utils/shared.utils";
import { useForm } from "react-hook-form";
import { fieldTypeMapping } from "@/features/case-management/utils/create-case.utils";
import { RMFormRenderer } from "@/components/request-management/RMFormRenderer";
import { useCreateRequestMutation } from "@/store/request-management/requestManagementApiSlice";
import { toastApi } from "@/components/toast/ToastProvider";
import { BackendFieldType } from "@/data/interfaces/form-submissions.interface";
import { formatFormFields } from "@/utils/forms.utils";

export interface FormType {
  id: string;
  name: string;
  forms: { id: string; name: string; is_active: boolean }[];
}

const CreateRequestManagementCase: React.FC = () => {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [requestTypes, setRequestTypes] = useState<FormType[]>([]);
  const [requestTypeOptions, setRequestTypeOptions] = useState<Option[]>([]);
  const [selectedTypeId, setSelectedTypeId] = useState<string>("");
  const [selectedForm, setSelectedForm] = useState<any>(null);
  const [formFields, setFormFields] = useState<any[]>([]);
  const fileInputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const [createRequest] = useCreateRequestMutation();

  const {
    control,
    setValue,
    getValues,
    watch,
    handleSubmit,
    reset,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm<any>({
    defaultValues: { fields: {} },
    mode: "onChange",
  });

  const watchedValues = watch();

  const handleCancel = () => navigate(-1);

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

  const fetchForm = async (formId: string) => {
    try {
      const response = await getRequest(`/get-form/${formId}`);
      const formData = response?.data?.data;
      setSelectedForm(formData);

      const fetchedFields = formData?.pages?.[0]?.formFields ?? [];
      const updatedFormFields = fetchedFields.map((field: any) => {
        if (!field.field) return { ...field, type: "section", gridCols: 4 };
        return {
          ...field,
          gridCols: 4,
          disabled: false,
          type: fieldTypeMapping[field.field.type] || "text",
          options: (field.field.options || []).map((option: any) => ({
            id: option.id,
            value: option.id,
            label: option.name,
            name: option.name,
          })),
        };
      });

      setFormFields(updatedFormFields);
      reset({ fields: {} });
    } catch (error) {
      handleError(error);
    }
  };

  const handleTypeChange = (value: string | string[]) => {
    const typeId = Array.isArray(value) ? value[0] : value;
    setSelectedTypeId(typeId);
    const type = requestTypes.find((t) => t.id === typeId);
    if (type && type.forms.length > 0) {
      fetchForm(type.forms[0].id);
    } else {
      setSelectedForm(null);
      setFormFields([]);
    }
  };

  useEffect(() => {
    fetchRequestTypes();
  }, []);

  const handleFormSubmit = async (data: any) => {
    if (!selectedTypeId || !selectedForm?.id) {
      alert("Please select a request type and form");
      return;
    }

    try {
      setIsSubmitting(true);
      const fieldTypeMap: Record<string, BackendFieldType> = {};

      selectedForm.pages?.forEach((page: any) => {
        page.formFields?.forEach((formField: any) => {
          if (formField.field && formField.field.type) {
            fieldTypeMap[formField.id] = formField.field
              .type as BackendFieldType;
          }
        });
      });

      const formattedFields = formatFormFields(data.fields || {}, fieldTypeMap);

      const formDataPayload = {
        form_id: selectedForm.id,
        formFields: formattedFields,
      };

      const formData = new FormData();
      formData.append("form_type_id", selectedTypeId);
      formData.append("formData", JSON.stringify(formDataPayload));

      const response = await createRequest(formData).unwrap();

      if (response?.statusCode === 201) {
        toastApi.success(
          response?.data?.message || "Request created successfully"
        );
        navigate(`/request-management/view/${response?.data?.requestId}`);
      }
    } catch (error) {
      handleError(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div>
      <FormModal
        title="Add New Request"
        onSave={handleSubmit(handleFormSubmit)}
        onClose={handleCancel}
        isSubmitting={isSubmitting}
      >
        <div className="mb-4">
          <Label className="mb-[2px]">
            Request Type<span className="text-red-500 ml-1">*</span>
          </Label>
          <SearchSelect
            options={requestTypeOptions}
            value={selectedTypeId}
            placeholder="Select Request Type"
            onValueChange={handleTypeChange}
            search={true}
          />
        </div>

        {formFields.length > 0 && (
          <form>
            <RMFormRenderer
              fields={formFields}
              setValue={setValue}
              control={control}
              errors={errors}
              getValues={getValues}
              watchedValues={watchedValues}
              uploadedFiles={{}}
              setUploadedFiles={() => {}}
              onAttachmentDeleted={() => {}}
              fileInputRefs={fileInputRefs}
              setError={setError}
              clearErrors={clearErrors}
            />
          </form>
        )}
      </FormModal>
    </div>
  );
};

export default CreateRequestManagementCase;
