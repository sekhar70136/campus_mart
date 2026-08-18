import { Router } from 'express';
import { param } from 'express-validator';
import WishlistController from '../controllers/wishlistController.js';
import validate from '../middleware/validationMiddleware.js';
import protect from '../middleware/authMiddleware.js';

const router = Router();

// --- API Router Registrations (All Protected) ---

// GET /api/wishlist (Fetch user wishlist)
router.get('/', protect, WishlistController.getWishlist);

// POST /api/wishlist/:productId (Add to wishlist)
router.post(
  '/:productId',
  protect,
  [
    param('productId').isMongoId().withMessage('Invalid product listing identifier format')
  ],
  validate,
  WishlistController.addToWishlist
);

// DELETE /api/wishlist/:productId (Remove from wishlist)
router.delete(
  '/:productId',
  protect,
  [
    param('productId').isMongoId().withMessage('Invalid product listing identifier format')
  ],
  validate,
  WishlistController.removeFromWishlist
);

export default router;
