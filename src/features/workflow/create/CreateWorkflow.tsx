import FormModal from "@/components/forms/FormModal";
import { FormRenderer } from "@/components/forms/FormRenderer";
import { toastApi } from "@/components/toast/ToastProvider";
import { Field } from "@/data/interfaces/shared.interface";
import {
  useAddWorkflowMutation,
  useUpdateWorkflowMutation,
} from "@/store/workspace_settings/automation/workflow/workflowApiSlice";
import { changeEmptyToNull, handleError } from "@/utils/shared.utils";
import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";

interface CreateWorkFlowProps {
  isOpen: boolean;
  onClose: () => void;
  workflowId?: string;
  order: number;
  workflowData?: any;
}
export const createWorkflowFields: Field[] = [
  {
    name: "name",
    label: "Workflow Name",
    placeholder: "Enter Workflow Name",
    type: "text",
    gridCols: 4,
    required: true,
    maxLength: 50,
    validate: (value: string) => {
      if (value && value.length < 3) {
        return "Name must be at least 3 characters long";
      }
      return null;
    },
  },
  {
    name: "description",
    label: "Workflow Description",
    placeholder: "Enter Workflow Description",
    type: "textarea",
    gridCols: 4,
    required: false,
    maxLength: 50,
  },
];
const CreateWorkflow: React.FC<CreateWorkFlowProps> = ({
  onClose,
  workflowId,
  order,
  workflowData,
}) => {
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    control,
    reset,
    getValues,
    formState: { errors },
  } = useForm<Record<string, any>>();
  const [addWorkflow, { isLoading: isAdding }] = useAddWorkflowMutation();
  const [updateWorkflow, { isLoading: isUpdating }] =
    useUpdateWorkflowMutation();
  useEffect(() => {
    if (workflowData) {
      reset(workflowData);
    }
  }, [workflowData, reset]);
  const onSubmit = async (data: Record<string, any>) => {
    const payload = {
      sequence_order: order,
      ...data,
    };
    const finalUpdatePayload = changeEmptyToNull({
      name: data.name,
      description: data.description,
    });
    try {
      if (workflowId) {
        const response = await updateWorkflow({
          id: workflowId,
          body: finalUpdatePayload,
        }).unwrap();
        const message =
          response?.message ||
          response?.data.message ||
          "Workflow updated successfully";
        toastApi.success(message);
        setTimeout(() => {
          onClose();
          reset({});
        }, 100);
      } else {
        const response = await addWorkflow(payload).unwrap();
        const message =
          response?.message ||
          response?.data.message ||
          "Workflow Created successfully";
        toastApi.success(message);
        navigate(
          `/workspace-settings/automation/fraud-workflow/${response.data.id}`
        );
      }
      reset({});
    } catch (err: any) {
      handleError(err);
    }
  };
  return (
    <div>
      <FormModal
        title={`${workflowId ? "Update" : "New"} Workflow`}
        onClose={onClose}
        onSave={handleSubmit(onSubmit)}
        sheetModal={true}
        isSubmitting={isAdding || isUpdating}
      >
        <form onSubmit={handleSubmit(onSubmit)}>
          <FormRenderer
            fields={createWorkflowFields}
            register={register}
            control={control}
            errors={errors}
            getValues={getValues}
          />
        </form>
      </FormModal>
    </div>
  );
};

export default CreateWorkflow;
