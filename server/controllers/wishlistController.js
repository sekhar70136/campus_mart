import Wishlist from '../models/Wishlist.js';
import Product from '../models/Product.js';
import asyncHandler from '../utils/asyncHandler.js';

/**
 * Controller to handle product bookmarking / wishlist management.
 */
class WishlistController {

  /**
   * Adds a product to the user's wishlist.
   * POST /api/wishlist/:productId
   */
  static addToWishlist = asyncHandler(async (req, res) => {
    const { productId } = req.params;

    // Check if the product exists
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product listing not found',
      });
    }

    try {
      // Create wishlist record (compound unique constraint on user + product prevents duplicates)
      const wishlistItem = await Wishlist.create({
        user: req.user.id,
        product: productId,
      });

      res.status(201).json({
        success: true,
        message: 'Product added to wishlist successfully',
        wishlistItem,
      });
    } catch (error) {
      // Catch MongoDB duplicate key error (code 11000)
      if (error.code === 11000) {
        return res.status(400).json({
          success: false,
          message: 'Product is already in your wishlist',
        });
      }
      throw error;
    }
  });

  /**
   * Removes a product from the user's wishlist.
   * DELETE /api/wishlist/:productId
   */
  static removeFromWishlist = asyncHandler(async (req, res) => {
    const { productId } = req.params;

    const result = await Wishlist.findOneAndDelete({
      user: req.user.id,
      product: productId,
    });

    if (!result) {
      return res.status(404).json({
        success: false,
        message: 'Product not found in your wishlist',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Product removed from wishlist successfully',
    });
  });

  /**
   * Fetches the user's wishlist with populated details.
   * GET /api/wishlist
   */
  static getWishlist = asyncHandler(async (req, res) => {
    // Retrieve wishlist matching user, populating product and its seller info
    const wishlist = await Wishlist.find({ user: req.user.id })
      .populate({
        path: 'product',
        populate: {
          path: 'seller',
          select: 'fullName profilePicture averageRating branch college',
        },
      })
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      wishlist,
    });
  });
}

export default WishlistController;
