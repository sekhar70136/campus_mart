import { Server } from 'socket.io';
import Chat from '../models/Chat.js';
import Product from '../models/Product.js';
import Notification from '../models/Notification.js';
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

  console.log('[Socket] Socket.IO Server initialized with real-time events.');

  io.on('connection', (socket) => {
    console.log(`[Socket] Client connected: ${socket.id}`);

    /**
     * Join Room event: allows clients to join conversation-scoped or user-scoped rooms.
     */
    socket.on('joinRoom', (roomName) => {
      socket.join(roomName);
      console.log(`[Socket] Client ${socket.id} joined room: ${roomName}`);
    });

    /**
     * Leave Room event.
     */
    socket.on('leaveRoom', (roomName) => {
      socket.leave(roomName);
      console.log(`[Socket] Client ${socket.id} left room: ${roomName}`);
    });

    /**
     * Send Message event: saves message in database and broadcasts in real-time.
     */
    socket.on('sendMessage', async ({ senderId, receiverId, productId, message }) => {
      try {
        if (!senderId || !receiverId || !productId || !message) {
          return console.error('[Socket Error] sendMessage parameters invalid');
        }

        if (senderId === receiverId) {
          return console.error('[Socket Error] Cannot send message to self');
        }

        const sender = await User.findById(senderId);
        if (!sender) {
          return console.error('[Socket Error] sendMessage: sender not found');
        }

        const receiver = await User.findById(receiverId);
        if (!receiver) {
          return console.error('[Socket Error] sendMessage: receiver not found');
        }

        const product = await Product.findById(productId);
        if (!product) {
          return console.error('[Socket Error] sendMessage: product not found');
        }

        // 1. Save text message log in database
        const chatMessage = await Chat.create({
          sender: senderId,
          receiver: receiverId,
          product: productId,
          message,
          isRead: false,
        });

        const conversationRoom = `chat_${productId}_${[senderId, receiverId].sort().join('_')}`;

        // 2. Broadcast message to conversation room
        io.to(conversationRoom).emit('receiveMessage', chatMessage);

        // 3. Emit message to receiver's private room (for inbox alert updates)
        io.to(`user_${receiverId}`).emit('receiveMessage', chatMessage);

        // 4. Create in-app Notification record in DB
        const productData = await Product.findById(productId);
        const truncatedTitle = productData.title.length > 100 ? productData.title.slice(0, 97) + '...' : productData.title;
        const notification = await Notification.create({
          user: receiverId,
          type: 'message',
          title: 'New Message',
          message: `New message regarding: ${truncatedTitle}`,
          isRead: false,
        });

        // 5. Broadcast notification badge event to receiver's private channel
        io.to(`user_${receiverId}`).emit('notification', {
          type: 'message',
          message: 'You have a new message',
          notification,
        });

        console.log(`[Socket] Message saved & broadcasted: ${chatMessage._id}`);
      } catch (error) {
        console.error(`[Socket Error] sendMessage handler error: ${error.message}`);
      }
    });

    /**
     * Mark As Read event: sets messages between participants for a product as read.
     */
    socket.on('markMessageRead', async ({ productId, senderId, receiverId }) => {
      try {
        if (!productId || !senderId || !receiverId) {
          return console.error('[Socket Error] markAsRead parameters invalid');
        }

        if (senderId === receiverId) {
          return console.error('[Socket Error] Cannot mark own messages as read');
        }

        const reader = await User.findById(receiverId);
        if (!reader) {
          return console.error('[Socket Error] markMessageRead: reader not found');
        }

        const sender = await User.findById(senderId);
        if (!sender) {
          return console.error('[Socket Error] markMessageRead: sender not found');
        }

        const product = await Product.findById(productId);
        if (!product) {
          return console.error('[Socket Error] markMessageRead: product not found');
        }

        await Chat.updateMany(
          {
            product: productId,
            sender: senderId,
            receiver: receiverId,
            isRead: false,
          },
          { $set: { isRead: true } }
        );

        const conversationRoom = `chat_${productId}_${[senderId, receiverId].sort().join('_')}`;

        // Broadcast to conversation room that messages were read
        io.to(conversationRoom).emit('messagesMarkedAsRead', {
          productId,
          senderId,
          readerId: receiverId,
        });

        console.log(`[Socket] Messages marked read: from ${senderId} to ${receiverId} for product ${productId}`);
      } catch (error) {
        console.error(`[Socket Error] markAsRead handler error: ${error.message}`);
      }
    });

    /**
     * Disconnect event.
     */
    socket.on('disconnect', () => {
      console.log(`[Socket] Client disconnected: ${socket.id}`);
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
