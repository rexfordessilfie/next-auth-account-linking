import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { IconType } from "react-icons";
import { FiAlertCircle, FiCheckCircle, FiInfo, FiX } from "react-icons/fi";

type ToastData = {
  message: string;
  type: "success" | "error" | "info";
};

type ToastProps = {
  notification?: ToastData;
  isOpen: boolean;
  onClose: () => void;
};

const toastStyles: Record<
  ToastData["type"],
  { Icon: IconType; className: string; duration: number }
> = {
  success: { Icon: FiCheckCircle, className: "text-success", duration: 5000 },
  info: { Icon: FiInfo, className: "text-accent", duration: 5000 },
  error: { Icon: FiAlertCircle, className: "text-danger", duration: 8000 },
};

const ToastContext = createContext({
  showToast: (_notification: ToastData) => {},
  hideToast: () => {},
});

export const Toast = ({ notification, isOpen, onClose }: ToastProps) => {
  const [isPaused, setIsPaused] = useState(false);
  const { Icon, className, duration } =
    toastStyles[notification?.type ?? "info"];

  // Close by itself, unless someone is pointing at it or has focus inside it
  useEffect(() => {
    if (!isOpen || isPaused) return;
    const timer = setTimeout(onClose, duration);
    return () => clearTimeout(timer);
  }, [isOpen, isPaused, notification, duration, onClose]);

  const close = () => {
    setIsPaused(false);
    onClose();
  };

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-50 flex justify-center p-4 sm:p-6">
      <div
        role={notification?.type === "error" ? "alert" : "status"}
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onFocus={() => setIsPaused(true)}
        onBlur={() => setIsPaused(false)}
        className={`flex w-full max-w-md items-start gap-3 rounded-lg border border-hairline bg-surface-raised py-3 pl-4 pr-2 text-sm leading-6 text-ink shadow-[0_8px_24px_rgb(0_0_0/0.08)] transition-[opacity,transform,visibility] duration-200 motion-reduce:transition-none ${
          isOpen
            ? "pointer-events-auto visible translate-y-0 opacity-100"
            : "invisible translate-y-2 opacity-0"
        }`}
      >
        {notification && (
          <>
            <Icon
              aria-hidden
              size={18}
              className={`mt-[3px] shrink-0 ${className}`}
            />
            <span className="min-w-0 flex-1 break-words">
              {notification.message}
            </span>
            <button
              type="button"
              aria-label="Dismiss"
              className="focus-ring -my-1 grid h-8 w-8 shrink-0 place-items-center text-ink-muted transition-colors duration-150 hover:text-ink motion-reduce:transition-none"
              onClick={close}
            >
              <FiX aria-hidden size={16} />
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export const ToastProvider = ({ children }: { children: React.ReactNode }) => {
  // The notification outlives isOpen so that it stays readable while fading out
  const [notification, setNotification] = useState<ToastData>();
  const [isOpen, setIsOpen] = useState(false);

  const showToast = useCallback((notification: ToastData) => {
    setNotification(notification);
    setIsOpen(true);
  }, []);
  const hideToast = useCallback(() => setIsOpen(false), []);

  const value = useMemo(
    () => ({ showToast, hideToast }),
    [showToast, hideToast]
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      <Toast notification={notification} isOpen={isOpen} onClose={hideToast} />
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  return useContext(ToastContext);
};
