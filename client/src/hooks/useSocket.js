import { useSocket as useContextSocket } from '../context/SocketContext.jsx';

/**
 * Custom hook to consume the Socket.IO Context.
 */
export const useSocket = () => {
  return useContextSocket();
};
