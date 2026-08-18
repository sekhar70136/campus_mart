import Product from '../models/Product.js';
import Wishlist from '../models/Wishlist.js';
import Notification from '../models/Notification.js';
import { getIO } from '../socket/socketServer.js';
import asyncHandler from '../utils/asyncHandler.js';

/**
 * Controller handling Marketplace Listings (CRUD, Search, Filter, Sort, Pagination).
 */
class ProductController {

  /**
   * Creates a new product listing.
   * POST /api/products
   */
  static createProduct = asyncHandler(async (req, res) => {
    const {
      title,
      description,
      category,
      originalPrice,
      sellingPrice,
      condition,
      location,
      college
    } = req.body;

    // Ensure requester is authenticated
    if (!req.user || !req.user.id) {
      console.error('[ProductController] createProduct called without authenticated user. Headers:', req.headers);
      return res.status(401).json({ success: false, message: 'Not authorized. Please login to create a product listing.' });
    }

    // Validate that images are uploaded
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please upload at least one image (maximum 5)',
      });
    }

    // Generate local asset paths
    const images = req.files.map((file) => `/uploads/${file.filename}`);

    // Create the Listing referencing the current user
    const product = await Product.create({
      seller: req.user.id,
      title,
      description,
      category,
      originalPrice: Number(originalPrice),
      sellingPrice: Number(sellingPrice),
      condition,
      images,
      // Default to seller's registered college if not explicitly provided
      college: college || req.user.college,
      location,
      status: 'Available'
    });

    res.status(201).json({
      success: true,
      message: 'Product listing created successfully',
      product,
    });
  });

  /**
   * Retrieves all product listings with search, filter, sort, and pagination.
   * GET /api/products
   */
  static getAllProducts = asyncHandler(async (req, res) => {
    const {
      search,
      category,
      condition,
      college,
      status,
      minPrice,
      maxPrice,
      sort,
      page = 1,
      limit = 10
    } = req.query;

    const query = {};

    // 1. Default scoping by User College
    // If 'all' is passed, fetch from all colleges. Else, filter by request query college or fall back to user's college.
    if (college) {
      if (college.toLowerCase() !== 'all') {
        query.college = college;
      }
    } else {
      query.college = req.user.college;
    }

    // 2. Status check: Default to Available if not explicitly filtering
    if (status) {
      query.status = status;
    } else {
      query.status = 'Available';
    }

    // 3. Category Filter
    if (category) {
      query.category = category;
    }

    // 4. Condition Filter
    if (condition) {
      query.condition = condition;
    }

    // 5. Price Range Filter
    if (minPrice || maxPrice) {
      query.sellingPrice = {};
      if (minPrice) query.sellingPrice.$gte = Number(minPrice);
      if (maxPrice) query.sellingPrice.$lte = Number(maxPrice);
    }

    // 6. Fuzzy MongoDB Text Search on Title & Description
    if (search) {
      query.$text = { $search: search };
    }

    // 7. Sort Options
    let sortObj = { createdAt: -1 }; // Default: Latest First
    if (sort === 'oldest') {
      sortObj = { createdAt: 1 };
    } else if (sort === 'price-asc') {
      sortObj = { sellingPrice: 1 };
    } else if (sort === 'price-desc') {
      sortObj = { sellingPrice: -1 };
    }

    // 8. Pagination Setup
    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.max(1, parseInt(limit));
    const skip = (pageNum - 1) * limitNum;

    // Execute queries
    const totalProducts = await Product.countDocuments(query);
    const products = await Product.find(query)
      .sort(sortObj)
      .skip(skip)
      .limit(limitNum)
      .populate('seller', 'fullName profilePicture averageRating');

    res.status(200).json({
      success: true,
      currentPage: pageNum,
      totalPages: Math.ceil(totalProducts / limitNum),
      totalProducts,
      products,
    });
  });

  /**
   * Retrieves detail metadata for a single product plus related products.
   * GET /api/products/:id
   */
  static getProductById = asyncHandler(async (req, res) => {
    const { id } = req.params;

    // Fetch and populate seller information (excluding sensitive mobile number for public view)
    const product = await Product.findById(id).populate(
      'seller',
      'fullName profilePicture averageRating totalReviews branch college'
    );

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product listing not found',
      });
    }

    // Increment view count metric using atomic operation
    await Product.findByIdAndUpdate(id, { $inc: { viewsCount: 1 } });
    const updatedProduct = await Product.findById(id).populate(
      'seller',
      'fullName profilePicture averageRating totalReviews branch college'
    );

    // Fetch related products (same category, available, excluding active product)
    const relatedProducts = await Product.find({
      category: updatedProduct.category,
      status: 'Available',
      _id: { $ne: updatedProduct._id },
    })
      .limit(4)
      .populate('seller', 'fullName profilePicture averageRating');

    res.status(200).json({
      success: true,
      product: updatedProduct,
      relatedProducts,
    });
  });

  /**
   * Updates an existing product listing.
   * PUT /api/products/:id
   */
  static updateProduct = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const {
      title,
      description,
      category,
      originalPrice,
      sellingPrice,
      condition,
      location,
      college
    } = req.body;

    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product listing not found',
      });
    }

    // Ownership check: Only the original seller can modify the listing
    if (product.seller.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized! You do not own this product listing',
      });
    }

    // Update simple fields (preserve old value only when new value is undefined/null)
    if (title !== undefined && title !== null && title !== '') product.title = title;
    if (description !== undefined && description !== null && description !== '') product.description = description;
    if (category !== undefined && category !== null && category !== '') product.category = category;
    if (originalPrice !== undefined && originalPrice !== null && originalPrice !== '') product.originalPrice = Number(originalPrice);
    if (sellingPrice !== undefined && sellingPrice !== null && sellingPrice !== '') product.sellingPrice = Number(sellingPrice);
    if (condition !== undefined && condition !== null && condition !== '') product.condition = condition;
    if (location !== undefined && location !== null && location !== '') product.location = location;
    if (college !== undefined && college !== null && college !== '') product.college = college;

    // Replace images if new ones are uploaded
    if (req.files && req.files.length > 0) {
      product.images = req.files.map((file) => `/uploads/${file.filename}`);
    }

    // Trigger validation and save
    await product.save();

    res.status(200).json({
      success: true,
      message: 'Product listing updated successfully',
      product,
    });
  });

  /**
   * Deletes a product listing.
   * DELETE /api/products/:id
   */
  static deleteProduct = asyncHandler(async (req, res) => {
    const { id } = req.params;

    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product listing not found',
      });
    }

    // Ownership authorization validation check
    if (product.seller.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized! You do not own this product listing',
      });
    }

    await product.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Product listing deleted successfully',
    });
  });

  /**
   * Retrieves products listed by the logged-in student.
   * GET /api/products/my/listings
   */
  static getMyListings = asyncHandler(async (req, res) => {
    const products = await Product.find({ seller: req.user.id }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      products,
    });
  });

  /**
   * Marks a listing status as Sold.
   * PATCH /api/products/:id/sold
   */
  static markAsSold = asyncHandler(async (req, res) => {
    const { id } = req.params;

    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product listing not found',
      });
    }

    // Ownership authorization check
    if (product.seller.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized! You do not own this product listing',
      });
    }

    // Set status to Sold
    product.status = 'Sold';
    await product.save();

    // Trigger in-app notifications for all users who wishlisted this product
    try {
      const wishlistedItems = await Wishlist.find({ product: id });
      const io = getIO();
      const truncatedTitle = product.title.length > 100 ? product.title.slice(0, 97) + '...' : product.title;
      for (const item of wishlistedItems) {
        // Create in-app Notification record
        await Notification.create({
          user: item.user,
          type: 'sold',
          title: 'Wishlisted Product Sold',
          message: `The product "${truncatedTitle}" in your wishlist has been marked as Sold.`,
          isRead: false,
        });

        // Broadcast alert over Socket
        io.to(`user_${item.user}`).emit('notification', {
          type: 'sold',
          message: `An item in your wishlist "${truncatedTitle}" has been marked as Sold`,
        });
      }
    } catch (err) {
      console.error(`[Notification Error] Failed to send Sold notifications: ${err.message}`);
    }

    res.status(200).json({
      success: true,
      message: 'Product listing marked as Sold successfully',
      product,
    });
  });
}

export default ProductController;
