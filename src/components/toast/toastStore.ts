import { ToastOptions } from "./ToastProvider";

type ToastFn = (
  title: string,
  description?: string,
  options?: ToastOptions
) => string;

let _show: ToastFn | null = null;

export const setToastShow = (showFn: ToastFn) => {
  _show = showFn;
};

function callShow(variant: "success" | "error" | "info" | "warning") {
  return (title: string, description?: string, options?: ToastOptions) => {
    if (!_show) {
      console.warn("Toast system not initialized yet");
      return "";
    }
    return _show(title, description, { ...options, variant });
  };
}

export const toastApi = {
  success: callShow("success"),
  error: callShow("error"),
  info: callShow("info"),
  warning: callShow("warning"),
};
