import { useAuth as useContextAuth } from '../context/AuthContext.jsx';

/**
 * Custom hook to consume the Auth Context.
 */
export const useAuth = () => {
  return useContextAuth();
};
