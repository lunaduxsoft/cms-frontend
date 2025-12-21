import { useState } from "react";
import { useDispatch } from "react-redux";
import { serverLogout, logout } from "@/store/auth/authSlice";
import { AppDispatch } from "@/store/store";
import { toastApi } from "@/components/toast/ToastProvider";

const useLogout = () => {
  const dispatch = useDispatch<AppDispatch>();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);

    try {
      await dispatch(serverLogout()).unwrap();
      toastApi.success("Logged out successfully");
    } catch (error: any) {
      toastApi.error("Logout failed. Clearing session locally...");
    } finally {
      localStorage.clear();
      sessionStorage.clear();
      dispatch(logout());
      window.location.href = "/login";
    }
  };

  return { handleLogout, isLoggingOut };
};

export default useLogout;
