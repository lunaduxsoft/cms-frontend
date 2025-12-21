import { useToast } from "./ToastProvider";

export const useAppToast = () => {
  const { show, dismiss, clearAll } = useToast();
  return {
    show,
    dismiss,
    clearAll,
    success: (title: string, description?: string, options?: any) =>
      show(title, description, { ...options, variant: "success" }),
    error: (title: string, description?: string, options?: any) =>
      show(title, description, { ...options, variant: "error" }),
    info: (title: string, description?: string, options?: any) =>
      show(title, description, { ...options, variant: "info" }),
    warning: (title: string, description?: string, options?: any) =>
      show(title, description, { ...options, variant: "warning" }),
  };
};
