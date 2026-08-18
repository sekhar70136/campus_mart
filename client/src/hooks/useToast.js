import { useToast as useContextToast } from '../context/ToastContext.jsx';

/**
 * Custom hook to consume the Toast notification Context.
 */
export const useToast = () => {
  return useContextToast();
};
