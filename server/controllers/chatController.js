import Chat from '../models/Chat.js';
import User from '../models/User.js';
import Product from '../models/Product.js';
import Notification from '../models/Notification.js';
import { getIO } from '../socket/socketServer.js';
import asyncHandler from '../utils/asyncHandler.js';

/**
 * Controller to handle REST chat history fetching and text transmission logs.
 */
class ChatController {

  /**
   * Fetches paginated past messages exchanged between two students for a specific listing.
   * Marks unread incoming messages as read.
   * GET /api/chat/:userId/:productId
   */
  static getChatHistory = asyncHandler(async (req, res) => {
    const { userId, productId } = req.params;
    const currentUserId = req.user.id;

    // Retrieve chat history
    const messages = await Chat.find({
      product: productId,
      $or: [
        { sender: currentUserId, receiver: userId },
        { sender: userId, receiver: currentUserId },
      ],
    }).sort({ createdAt: 1 });

    // Mark all unread incoming messages from the other participant as read
    await Chat.updateMany(
      {
        product: productId,
        sender: userId,
        receiver: currentUserId,
        isRead: false,
      },
      { $set: { isRead: true } }
    );

    // Optionally notify the other user that their messages have been read
    const io = getIO();
    const conversationRoom = `chat_${productId}_${[currentUserId, userId].sort().join('_')}`;
    io.to(conversationRoom).emit('messagesMarkedAsRead', {
      productId,
      readerId: currentUserId,
      senderId: userId,
    });

    res.status(200).json({
      success: true,
      messages,
    });
  });

  /**
   * Sends a message via REST post request and triggers real-time Socket.IO broadcasts.
   * POST /api/chat/send
   */
  static sendMessage = asyncHandler(async (req, res) => {
    const { receiverId, productId, message } = req.body;
    const senderId = req.user.id;

    // Check receiver exists
    const receiver = await User.findById(receiverId);
    if (!receiver) {
      return res.status(404).json({
        success: false,
        message: 'Recipient student profile not found',
      });
    }

    // Prevent sending messages to self
    if (receiverId === senderId) {
      return res.status(400).json({
        success: false,
        message: 'You cannot send a message to yourself',
      });
    }

    // Check product exists
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product listing context not found',
      });
    }

    // Save text message in database log
    const chatMessage = await Chat.create({
      sender: senderId,
      receiver: receiverId,
      product: productId,
      message,
      isRead: false,
    });

    const io = getIO();
    
    // Define conversation-scoped socket room identifier
    const conversationRoom = `chat_${productId}_${[senderId, receiverId].sort().join('_')}`;

    // Broadcast message to the active conversation room
    io.to(conversationRoom).emit('receiveMessage', chatMessage);

    // Also broadcast to receiver's private inbox channel for badge increments
    io.to(`user_${receiverId}`).emit('receiveMessage', chatMessage);

    // Log in-app notification in database
    const truncatedTitle = product.title.length > 100 ? product.title.slice(0, 97) + '...' : product.title;
    await Notification.create({
      user: receiverId,
      type: 'message',
      title: 'New Message',
      message: `New message from ${req.user.fullName} regarding: ${truncatedTitle}`,
      isRead: false,
    });

    // Broadcast in-app notification badge refresh event to the receiver
    io.to(`user_${receiverId}`).emit('notification', {
      type: 'message',
      message: `New message from ${req.user.fullName}`,
    });

    res.status(201).json({
      success: true,
      message: 'Message sent successfully',
      chatMessage,
    });
  });

  /**
   * Retrieves all chat messages involving the logged-in student.
   * GET /api/chat
   */
  static getUserChats = asyncHandler(async (req, res) => {
    const chats = await Chat.find({
      $or: [
        { sender: req.user.id },
        { receiver: req.user.id }
      ]
    })
      .sort({ createdAt: -1 })
      .populate('sender', 'fullName profilePicture')
      .populate('receiver', 'fullName profilePicture')
      .populate('product', 'title images status seller');

    res.status(200).json({
      success: true,
      chats,
    });
  });
}

export default ChatController;
