import React from "react";
import { useForm, SubmitHandler } from "react-hook-form";
import { Label } from "@/components/ui/label";
import { PasswordInput } from "@/components/ui/custom/password-input";
import { putRequest } from "@/utils/api-functions";
import { handleError } from "@/utils/shared.utils";
import { encryptText } from "@/utils/encryption";
import { ExtraSmallText } from "@/components/ui/custom/typography";
import { toastApi } from "@/components/toast/ToastProvider";
import SheetModal from "@/components/ui/custom/sheet-modal";

type ChangePasswordFormData = {
  new_password: string | null;
  confirm_new_password: string | null;
};

interface ChangePasswordProps {
  isOpen: boolean;
  onClose: () => void;
  formRef: React.RefObject<HTMLFormElement | null>;
}

const ChangePassword: React.FC<ChangePasswordProps> = ({
  isOpen,
  onClose,
  formRef,
}) => {
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<ChangePasswordFormData>();

  const newPassword = watch("new_password", null);

  const onSubmit: SubmitHandler<ChangePasswordFormData> = async (data) => {
    try {
      const encryptedPassword = encryptText(String(data.new_password));
      const response = await putRequest("/change-password", {
        newPassword: encryptedPassword,
      });

      if (response.success) {
        toastApi.success("Password changed successfully!");
        onClose();
      } else {
        toastApi.error(
          response.error.message ||
            "Failed to change password. Please try again."
        );
      }
    } catch (error) {
      handleError(error);
    }
  };

  return (
    <SheetModal
      title="Change Password"
      isOpen={isOpen}
      onClose={onClose}
      onSave={() => handleSubmit(onSubmit)()}
    >
      <div className="p-6">
        <form
          ref={formRef}
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-4"
        >
          <div className="grid w-full items-center">
            <Label htmlFor="new_password">New Password</Label>
            <PasswordInput
              id="new_password"
              placeholder="Enter your new password"
              {...register("new_password", {
                required: "New password is required",
                minLength: {
                  value: 8,
                  message: "Password must be at least 8 characters",
                },
              })}
            />
            {errors.new_password && (
              <ExtraSmallText variant="error" className="mt-2 ml-1 capitalize">
                {errors.new_password.message}
              </ExtraSmallText>
            )}
          </div>
          <div className="grid w-full items-center">
            <Label htmlFor="confirm_new_password">Confirm New Password</Label>
            <PasswordInput
              id="confirm_new_password"
              placeholder="Confirm your new password"
              {...register("confirm_new_password", {
                required: "Please confirm your new password",
                validate: (value) =>
                  value === newPassword || "The passwords do not match",
              })}
            />
            {errors.confirm_new_password && (
              <ExtraSmallText variant="error" className="mt-2 ml-1 capitalize">
                {errors.confirm_new_password.message}
              </ExtraSmallText>
            )}
          </div>
        </form>
      </div>
    </SheetModal>
  );
};

export default ChangePassword;
