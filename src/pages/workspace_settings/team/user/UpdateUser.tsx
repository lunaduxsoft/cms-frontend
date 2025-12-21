import { FormRenderer } from "@/components/forms/FormRenderer";
import AlertMessage from "@/components/ui/custom/alert";
import FormModal from "@/components/forms/FormModal";
import { useUpdateUser } from "@/features/teams/users/hooks/useUpdateUser";
import FormSkeleton from "@/components/ui/skeleton/FormSkeleton";

const UpdateUser = () => {
  const {
    register,
    control,
    errors,
    fields,
    canWrite,
    isLoading,
    isSubmitting,
    onClose,
    onSubmit,
  } = useUpdateUser();

  return (
    <FormModal
      title="Update User"
      onClose={onClose}
      onSave={onSubmit}
      isSubmitting={isSubmitting}
      viewMode={!canWrite}
    >
      {isLoading ? (
        <FormSkeleton />
      ) : (
        <div>
          <h1 className="text-2xl md:text-3xl font-semibold mb-3">
            Update User
          </h1>
          <AlertMessage variant="primary" className="mt-2 mb-6">
            Mandatory fields are marked; complete the rest as fully as you can.
          </AlertMessage>
          <FormRenderer
            fields={fields}
            register={register}
            control={control}
            errors={errors}
          />
        </div>
      )}
    </FormModal>
  );
};

export default UpdateUser;
