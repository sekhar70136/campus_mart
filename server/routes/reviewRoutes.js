import { Router } from 'express';
import { check, param } from 'express-validator';
import ReviewController from '../controllers/reviewController.js';
import validate from '../middleware/validationMiddleware.js';
import protect from '../middleware/authMiddleware.js';

const router = Router();

// Validation Rules for Review operations
const createReviewValidation = [
  check('sellerId')
    .notEmpty().withMessage('Seller reference is required')
    .isMongoId().withMessage('Invalid seller user identifier format'),
  check('productId')
    .notEmpty().withMessage('Product context is required')
    .isMongoId().withMessage('Invalid product listing identifier format'),
  check('rating')
    .notEmpty().withMessage('Rating score is required')
    .isInt({ min: 1, max: 5 }).withMessage('Rating score must be an integer between 1 and 5'),
  check('comment')
    .optional()
    .isLength({ max: 500 }).withMessage('Comment text cannot exceed 500 characters')
    .trim()
];

const getReviewsValidation = [
  param('sellerId').isMongoId().withMessage('Invalid seller user identifier format')
];

// --- API Router Registrations (All Protected) ---

// POST /api/reviews (Add seller rating review)
router.post('/', protect, createReviewValidation, validate, ReviewController.createReview);

// GET /api/reviews/seller/:sellerId (Get user feedback list for a seller)
router.get('/seller/:sellerId', protect, getReviewsValidation, validate, ReviewController.getSellerReviews);

export default router;
