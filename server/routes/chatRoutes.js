import { Router } from 'express';
import { param, check } from 'express-validator';
import ChatController from '../controllers/chatController.js';
import validate from '../middleware/validationMiddleware.js';
import protect from '../middleware/authMiddleware.js';

const router = Router();

// Validation Rules for Chat REST Operations
const getChatHistoryValidation = [
  param('userId').isMongoId().withMessage('Invalid recipient user identifier format'),
  param('productId').isMongoId().withMessage('Invalid product listing identifier format')
];

const sendMessageValidation = [
  check('receiverId')
    .notEmpty().withMessage('Recipient user identifier is required')
    .isMongoId().withMessage('Invalid recipient user identifier format'),
  check('productId')
    .notEmpty().withMessage('Product context is required')
    .isMongoId().withMessage('Invalid product listing identifier format'),
  check('message')
    .notEmpty().withMessage('Message text cannot be empty')
    .isLength({ min: 1, max: 2000 }).withMessage('Message must be between 1 and 2000 characters')
    .trim()
];

// --- API Router Registrations (All Protected) ---

// GET /api/chat/:userId/:productId (Fetch chat logs between two users for a product)
router.get('/:userId/:productId', protect, getChatHistoryValidation, validate, ChatController.getChatHistory);

// GET /api/chat (Fetch conversations log list)
router.get('/', protect, ChatController.getUserChats);

// POST /api/chat/send (Send message and broadcast updates)
router.post('/send', protect, sendMessageValidation, validate, ChatController.sendMessage);

export default router;
