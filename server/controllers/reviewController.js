import mongoose from 'mongoose';
import Review from '../models/Review.js';
import User from '../models/User.js';
import Product from '../models/Product.js';
import Notification from '../models/Notification.js';
import { getIO } from '../socket/socketServer.js';
import asyncHandler from '../utils/asyncHandler.js';

/**
 * Controller to handle Seller Ratings & Reviews.
 */
class ReviewController {

  /**
   * Submits a rating/review for a seller after transaction is marked as Sold.
   * POST /api/reviews
   */
  static createReview = asyncHandler(async (req, res) => {
    const { sellerId, productId, rating, comment } = req.body;
    const buyerId = req.user.id;

    // Prevent user from reviewing themselves
    if (sellerId === buyerId) {
      return res.status(400).json({
        success: false,
        message: 'You cannot write a review for yourself',
      });
    }

    // Verify product exists
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product transaction not found',
      });
    }

    // Enforce that reviews can only occur after listing is marked Sold
    if (product.status !== 'Sold') {
      return res.status(400).json({
        success: false,
        message: 'Reviews are only allowed after the product is marked as Sold',
      });
    }

    // Validate that the target seller matches the product's registered owner
    if (product.seller.toString() !== sellerId) {
      return res.status(400).json({
        success: false,
        message: 'The selected seller does not match the product owner',
      });
    }

    // Check if the buyer has already reviewed this specific product listing transaction
    const existingReview = await Review.findOne({ buyer: buyerId, product: productId });
    if (existingReview) {
      return res.status(400).json({
        success: false,
        message: 'You have already submitted a review for this product transaction',
      });
    }

    // Create the Review
    const review = await Review.create({
      buyer: buyerId,
      seller: sellerId,
      product: productId,
      rating: Number(rating),
      comment: comment || '',
    });

    // Recalculate averageRating and totalReviews for the target seller
    const stats = await Review.aggregate([
      { $match: { seller: new mongoose.Types.ObjectId(sellerId) } },
      {
        $group: {
          _id: '$seller',
          averageRating: { $avg: '$rating' },
          totalReviews: { $sum: 1 },
        },
      },
    ]);

    if (stats.length > 0) {
      const avg = Math.round(stats[0].averageRating * 10) / 10; // Round to 1 decimal place
      await User.findByIdAndUpdate(sellerId, {
        averageRating: avg,
        totalReviews: stats[0].totalReviews,
      });
    }

    // Trigger in-app notification for the seller
    const truncatedTitle = product.title.length > 100 ? product.title.slice(0, 97) + '...' : product.title;
    await Notification.create({
      user: sellerId,
      type: 'review',
      title: 'New Review Received',
      message: `${req.user.fullName} left a ${rating}-star review for: ${truncatedTitle}`,
      isRead: false,
    });

    // Notify seller over Socket
    const io = getIO();
    io.to(`user_${sellerId}`).emit('notification', {
      type: 'review',
      message: `You received a new review from ${req.user.fullName}`,
    });

    res.status(201).json({
      success: true,
      message: 'Review submitted successfully',
      review,
    });
  });

  /**
   * Fetches reviews received by a specific seller.
   * GET /api/reviews/seller/:sellerId
   */
  static getSellerReviews = asyncHandler(async (req, res) => {
    const { sellerId } = req.params;

    const reviews = await Review.find({ seller: sellerId })
      .populate('buyer', 'fullName profilePicture')
      .populate('product', 'title')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      reviews,
    });
  });
}

export default ReviewController;
