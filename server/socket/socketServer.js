import { Server } from 'socket.io';
import Chat from '../models/Chat.js';
import cookieParser from 'cookie-parser';
import JwtService from '../services/jwtService.js';
import User from '../models/User.js';

let io = null;

/**
 * Initializes the Socket.IO server, binds it to HTTP server, and registers event listeners.
 * 
 * @param {object} httpServer - Node.js HTTP Server instance.
 * @returns {object} Initialized Socket.IO Server instance.
 */
export const initSocket = (httpServer) => {
  const configuredClientUrls = (process.env.CLIENT_URLS || process.env.CLIENT_URL || 'http://localhost:5173,http://localhost:5174')
    .split(',')
    .map((u) => u.trim())
    .filter(Boolean);

  const clientUrls = Array.from(
    new Set(
      configuredClientUrls.flatMap((url) => {
        const normalizedUrl = url.replace(/\/$/, '');
        return [
          normalizedUrl,
          normalizedUrl.replace('localhost', '127.0.0.1'),
          normalizedUrl.replace('127.0.0.1', 'localhost'),
        ];
      })
    )
  );

  io = new Server(httpServer, {
    cors: {
      origin: (origin, callback) => {
        if (!origin) return callback(null, true);
        if (clientUrls.includes(origin)) return callback(null, true);
        return callback(new Error('Socket.IO CORS policy: origin not allowed'));
      },
      methods: ['GET', 'POST'],
      credentials: true,
    },
  });

  io.engine.use(cookieParser());
  io.use(async (socket, next) => {
    try {
      const { id } = JwtService.verifyToken(socket.request.cookies.token);
      if (!await User.exists({ _id: id })) throw new Error();
      socket.data.userId = id;
      next();
    } catch {
      next(new Error('Sign in to use chat'));
    }
  });

  // Only the server chooses rooms. Writes go through the validated REST API.
  io.on('connection', socket => {
    const receiverId = socket.data.userId;
    socket.join('user_' + receiverId);
    socket.on('markMessageRead', async payload => {
      const { productId, senderId } = payload || {};
      if (![productId, senderId].every(id => typeof id === 'string' && /^[a-f0-9]{24}$/.test(id))) return;
      try {
        await Chat.updateMany(
          { product: productId, sender: senderId, receiver: receiverId, isRead: false },
          { $set: { isRead: true } }
        );
        io.to('user_' + senderId).emit('messagesMarkedAsRead', { productId, senderId, readerId: receiverId });
      } catch (error) {
        console.error('Read receipt failed', error.name);
      }
    });
  });

  return io;
};

/**
 * Returns the active Socket.IO server instance.
 * Throws an error if called before initialization.
 * 
 * @returns {object} The active Socket.IO server instance.
 */
export const getIO = () => {
  if (!io) {
    throw new Error('[Socket Error] Socket.IO has not been initialized yet!');
  }
  return io;
};
