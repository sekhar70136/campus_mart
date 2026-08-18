import Notification from '../models/Notification.js';
import asyncHandler from '../utils/asyncHandler.js';

/**
 * Controller to handle in-app user notifications.
 */
class NotificationController {

  /**
   * Fetches all notifications for the logged-in student.
   * GET /api/notifications
   */
  static getNotifications = asyncHandler(async (req, res) => {
    if (!req.user || !req.user.id) {
      return res.status(401).json({ success: false, message: 'Not authorized' });
    }

    const notifications = await Notification.find({ user: req.user.id }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      notifications,
    });
  });

  /**
   * Marks a specific notification as read.
   * PATCH /api/notifications/:id/read
   */
  static markAsRead = asyncHandler(async (req, res) => {
    const { id } = req.params;

    if (!req.user || !req.user.id) {
      return res.status(401).json({ success: false, message: 'Not authorized' });
    }

    const notification = await Notification.findById(id);
    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'Notification not found',
      });
    }

    // Ownership check: Ensure the notification belongs to the active requester
    if (notification.user.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized! You do not own this notification',
      });
    }

    notification.isRead = true;
    await notification.save();

    res.status(200).json({
      success: true,
      message: 'Notification marked as read successfully',
      notification,
    });
  });

  /**
   * Retrieves the count of unread notifications for the active user.
   * GET /api/notifications/unread-count
   */
  static getUnreadCount = asyncHandler(async (req, res) => {
    if (!req.user || !req.user.id) {
      return res.status(401).json({ success: false, message: 'Not authorized' });
    }

    const unreadCount = await Notification.countDocuments({
      user: req.user.id,
      isRead: false,
    });

    res.status(200).json({
      success: true,
      unreadCount,
    });
  });
}

export default NotificationController;
