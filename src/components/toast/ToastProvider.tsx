import React, {
  createContext,
  useContext,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X, AlertCircle, Info } from "lucide-react";
import { IoCheckmarkCircleSharp } from "react-icons/io5";
import { SmallText } from "../ui/custom/typography";
import { Card } from "../ui/card";

export type ToastVariant = "success" | "error" | "info" | "warning";

export type ToastOptions = {
  id?: string;
  variant?: ToastVariant;
  duration?: number | null;
  action?: {
    label: string;
    onClick: () => void;
  };
  meta?: Record<string, any>;
};

export type Toast = {
  id: string;
  title?: string;
  description?: string;
  variant: ToastVariant;
  duration: number | null;
  action?: ToastOptions["action"];
  createdAt: number;
  meta?: Record<string, any>;
};

type ToastContextType = {
  show: (title: string, description?: string, options?: ToastOptions) => string;
  dismiss: (id: string) => void;
  clearAll: () => void;
};

const ToastContext = createContext<ToastContextType | null>(null);

export const useToast = (): ToastContextType => {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within ToastProvider");
  return ctx;
};

let externalShow: ToastContextType["show"] | null = null;

function callShow(variant: ToastVariant) {
  return (
    title: string,
    descriptionOrOptions?: string | ToastOptions,
    maybeOptions?: ToastOptions
  ) => {
    if (!externalShow) {
      console.warn("Toast system not ready yet");
      return "";
    }

    let description: string | undefined;
    let options: ToastOptions | undefined;

    if (typeof descriptionOrOptions === "string") {
      description = descriptionOrOptions;
      options = maybeOptions;
    } else {
      options = descriptionOrOptions;
    }

    return externalShow(title, description, { ...options, variant });
  };
}

export const toastApi = {
  success: callShow("success"),
  error: callShow("error"),
  info: callShow("info"),
  warning: callShow("warning"),
};

const DEFAULT_DURATION = 4000;
const DEFAULT_MAX_VISIBLE = 3;

export const ToastProvider: React.FC<{
  children: React.ReactNode;
  maxVisible?: number;
  defaultDuration?: number;
}> = ({
  children,
  maxVisible = DEFAULT_MAX_VISIBLE,
  defaultDuration = DEFAULT_DURATION,
}) => {
  const [visible, setVisible] = useState<Toast[]>([]);
  const queueRef = useRef<Toast[]>([]);
  const timersRef = useRef<Record<string, number | NodeJS.Timeout>>({});
  const idCounter = useRef(0);

  const flushQueue = useCallback(() => {
    setVisible((prev) => {
      const space = Math.max(0, maxVisible - prev.length);
      if (space <= 0) return prev;
      const next = queueRef.current.splice(0, space);
      return [...prev, ...next];
    });
  }, [maxVisible]);

  const scheduleAutoDismiss = useCallback(
    (t: Toast) => {
      if (t.duration === null) return;
      if (!t.duration || t.duration <= 0) return;
      if (timersRef.current[t.id]) clearTimeout(timersRef.current[t.id] as any);

      const timeout = setTimeout(() => {
        setVisible((prev) => prev.filter((p) => p.id !== t.id));
        delete timersRef.current[t.id];
        setTimeout(flushQueue, 20);
      }, t.duration);

      timersRef.current[t.id] = timeout;
    },
    [flushQueue]
  );

  useEffect(() => {
    visible.forEach((t) => {
      if (t.duration !== null && !timersRef.current[t.id]) {
        scheduleAutoDismiss(t);
      }
    });
    return () => {
      Object.values(timersRef.current).forEach((v) => clearTimeout(v as any));
      timersRef.current = {};
    };
  }, [visible, scheduleAutoDismiss]);

  const show = useCallback(
    (title: string, description?: string, options?: ToastOptions) => {
      const id = options?.id ?? `toast_${Date.now()}_${++idCounter.current}`;
      const variant = options?.variant ?? "info";
      const duration =
        typeof options?.duration === "number"
          ? options.duration
          : defaultDuration;

      const toastObj: Toast = {
        id,
        title,
        description,
        variant,
        duration,
        action: options?.action,
        createdAt: Date.now(),
        meta: options?.meta ?? {},
      };

      setVisible((prev) => {
        if (prev.length < maxVisible) {
          return [...prev, toastObj];
        } else {
          queueRef.current.push(toastObj);
          return prev;
        }
      });

      setTimeout(() => {
        setVisible((prev) => {
          const isVisible = prev.find((p) => p.id === toastObj.id);
          if (isVisible) scheduleAutoDismiss(toastObj);
          return prev;
        });
      }, 0);

      return id;
    },
    [defaultDuration, maxVisible, scheduleAutoDismiss]
  );

  const dismiss = useCallback(
    (id: string) => {
      if (timersRef.current[id]) {
        clearTimeout(timersRef.current[id] as any);
        delete timersRef.current[id];
      }
      setVisible((prev) => {
        const remaining = prev.filter((t) => t.id !== id);
        if (prev.length !== remaining.length) setTimeout(flushQueue, 20);
        return remaining;
      });
    },
    [flushQueue]
  );

  const clearAll = useCallback(() => {
    Object.values(timersRef.current).forEach((v) => clearTimeout(v as any));
    timersRef.current = {};
    queueRef.current = [];
    setVisible([]);
  }, []);

  useEffect(() => {
    externalShow = show;
  }, [show]);

  const renderIcon = (variant: ToastVariant) => {
    const base = "h-5 w-5";
    switch (variant) {
      case "success":
        return <IoCheckmarkCircleSharp className={`${base} text-green-600`} />;
      case "error":
        return <AlertCircle className={`${base} text-red-600`} />;
      case "warning":
        return <AlertCircle className={`${base} text-amber-600`} />;
      case "info":
      default:
        return <Info className={`${base} text-blue-600`} />;
    }
  };

  return (
    <ToastContext.Provider value={{ show, dismiss, clearAll }}>
      {children}
      <div className="fixed z-100 pointer-events-none bottom-4 right-4 w-full max-w-sm">
        <div className="flex flex-col gap-3">
          <AnimatePresence initial={false}>
            {visible.map((t) => (
              <motion.div
                key={t.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 8 }}
                transition={{ duration: 0.2 }}
                className="pointer-events-auto"
              >
                <Card
                  role={t.variant === "error" ? "alert" : "status"}
                  aria-live={t.variant === "error" ? "assertive" : "polite"}
                  className="flex items-center gap-3 p-3 shadow-md"
                >
                  {renderIcon(t.variant)}
                  <div className="flex-1 text-sm">
                    {t.title && (
                      <SmallText className="font-normal">{t.title}</SmallText>
                    )}
                    {t.description && (
                      <div className="text-xs text-muted-foreground mt-0.5">
                        {t.description}
                      </div>
                    )}
                    {t.action && (
                      <button
                        onClick={() => {
                          try {
                            t.action!.onClick();
                          } finally {
                            dismiss(t.id);
                          }
                        }}
                        className="text-xs font-medium text-primary hover:underline mt-1"
                      >
                        {t.action.label}
                      </button>
                    )}
                  </div>
                  <button
                    aria-label="Dismiss"
                    className="text-gray-400 hover:text-gray-600"
                    onClick={() => dismiss(t.id)}
                  >
                    <X className="h-4 w-4" />
                  </button>
                </Card>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </ToastContext.Provider>
  );
};
