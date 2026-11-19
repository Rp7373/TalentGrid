import { useContext } from 'react';
import { ToastContext } from '../context/toast-context-instance';

export default function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    return {
      showToast: () => {},
      removeToast: () => {},
    };
  }
  return context;
}
