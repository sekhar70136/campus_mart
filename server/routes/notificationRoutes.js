import { Router } from 'express';
import { param } from 'express-validator';
import NotificationController from '../controllers/notificationController.js';
import validate from '../middleware/validationMiddleware.js';
import protect from '../middleware/authMiddleware.js';

const router = Router();

// --- API Router Registrations (All Protected) ---

// GET /api/notifications (Fetch notifications list)
router.get('/', protect, NotificationController.getNotifications);

// GET /api/notifications/unread-count (Fetch unread count)
router.get('/unread-count', protect, NotificationController.getUnreadCount);

// PATCH /api/notifications/:id/read (Mark a specific notification as read)
router.patch(
  '/:id/read',
  protect,
  [
    param('id').isMongoId().withMessage('Invalid notification identifier format')
  ],
  validate,
  NotificationController.markAsRead
);

export default router;
