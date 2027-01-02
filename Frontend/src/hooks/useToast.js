import { useContext } from "react";
import { ToastContext } from "../context/toastContext";

const noop = () => {};

const useToast = () => {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    return {
      toast: { success: noop, error: noop, info: noop },
      dismiss: noop,
    };
  }
  return ctx;
};

export default useToast;
