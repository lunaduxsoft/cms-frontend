import { UseFormReturn } from "react-hook-form";
import { User } from "@/data/interfaces/user.interface";
import { userFormFields } from "@/utils/formFields";
import FormModal from "@/components/forms/FormModal";
import { FormRenderer } from "@/components/forms/FormRenderer";
import AlertMessage from "@/components/ui/custom/alert";
import { Loader2 } from "lucide-react";

interface UserFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: Record<string, any>) => void;
  form: UseFormReturn<Record<string, any>>;
  updateRowData: User | null;
  isSubmitting: boolean;
  isDropdownLoading: boolean;
  roles: any[];
  countryCodes: any[];
  reportingManagers: any[];
  departmentGroups: any[];
  timezones: any[];
}

export const UserForm = ({
  isOpen,
  onClose,
  onSubmit,
  form,
  updateRowData,
  isSubmitting,
  isDropdownLoading,
  roles,
  countryCodes,
  reportingManagers,
  departmentGroups,
  timezones,
}: UserFormProps) => {
  if (!isOpen) return null;

  const {
    register,
    control,
    getValues,
    formState: { errors },
    handleSubmit,
  } = form;

  return (
    <FormModal
      title={updateRowData ? "Update User" : "New User"}
      onClose={onClose}
      onSave={handleSubmit(onSubmit)}
      updateMode={Boolean(updateRowData)}
      isSubmitting={isSubmitting || isDropdownLoading}
    >
      {isDropdownLoading ? (
        <div className="flex justify-center items-center h-48">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <span className="ml-2">Loading Form...</span>
        </div>
      ) : (
        <div className="space-y-2">
          <h1 className="text-2xl md:text-3xl font-semibold">
            {`${updateRowData ? "Update" : "New"} User`}
          </h1>
          <AlertMessage variant="primary" className="mb-4">
            Mandatory fields are marked; complete the rest as fully as you can.
          </AlertMessage>
          <form>
            <FormRenderer
              fields={userFormFields(
                roles,
                countryCodes,
                reportingManagers,
                departmentGroups,
                timezones
              )}
              register={register}
              control={control}
              errors={errors}
              getValues={getValues}
              updateRowData={updateRowData}
            />
          </form>
        </div>
      )}
    </FormModal>
  );
};
