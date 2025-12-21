import { FormRenderer } from "@/components/forms/FormRenderer";
import SheetModal from "@/components/ui/custom/sheet-modal";
import { subFormFields } from "@/data/fields/form-fields/sub-form";
import { useForm } from "react-hook-form";
import { useEffect, useState } from "react";

interface CreateSubFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: {
    name: string;
    description: string;
    sequenceOrder: number;
  }) => Promise<boolean>;
  sequenceOrder: number;
}

const CreateSubFormModal = ({
  isOpen,
  onClose,
  onSave,
  sequenceOrder,
}: CreateSubFormModalProps) => {
  const {
    register,
    control,
    formState: { errors },
    getValues,
    reset,
  } = useForm<any>();

  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      reset();
    }
  }, [isOpen, reset]);

  const handleSubmit = async () => {
    const data = getValues();
    setIsSaving(true);
    try {
      const isSuccess = await onSave({
        name: data.name,
        description: data.description,
        sequenceOrder: sequenceOrder + 1,
      });

      if (isSuccess) {
        onClose();
      }
    } catch (error) {
    } finally {
      setIsSaving(false);
    }
  };
  return (
    <SheetModal
      isOpen={isOpen}
      onClose={onClose}
      title="New Sub Form"
      onSave={handleSubmit}
      isSaving={isSaving}
    >
      <div className="grid gap-4 p-6">
        <FormRenderer
          fields={subFormFields()}
          register={register}
          control={control}
          errors={errors}
          getValues={getValues}
          viewMode={false}
        />
      </div>
    </SheetModal>
  );
};

export default CreateSubFormModal;
