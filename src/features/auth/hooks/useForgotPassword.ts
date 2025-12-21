import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { postRequest } from "@/utils/api-functions";
import { handleError } from "@/utils/shared.utils";
import { toastApi } from "@/components/toast/ToastProvider";

export const useForgotPassword = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({ email: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  /** Handle input change */
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    if (!isSuccess) {
      setFormData({ ...formData, [e.target.name]: e.target.value });
    }
  };

  /** Handle form submission */
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setIsSuccess(false);
    setSuccessMessage("");

    try {
      const response = await postRequest("/authentication/forgot-password", {
        email: formData.email,
      });

      if (response.success) {
        const message =
          response.data.message ||
          "Password reset instructions sent successfully!";
        toastApi.success(message);
        setFormData({ email: "" });
        setIsSuccess(true);
        setSuccessMessage(message);
      } else {
        toastApi.error(
          response.error?.message || "Failed to send reset instructions."
        );
      }
    } catch (err: any) {
      handleError(err);
    } finally {
      setLoading(false);
    }
  };

  /** Navigation handlers */
  const goToLogin = () => navigate("/login");

  const goBack = () => {
    setError(null);
    navigate("/login");
  };

  return {
    formData,
    handleChange,
    handleSubmit,
    loading,
    error,
    isSuccess,
    successMessage,
    goToLogin,
    goBack,
  };
};
