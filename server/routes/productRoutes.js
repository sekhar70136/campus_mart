import { Router } from 'express';
import { check } from 'express-validator';
import ProductController from '../controllers/productController.js';
import validate from '../middleware/validationMiddleware.js';
import protect from '../middleware/authMiddleware.js';
import { uploadProductImages } from '../middleware/uploadMiddleware.js';

const router = Router();

// Validation Rules for Listing creation
const productCreateValidation = [
  check('title')
    .notEmpty().withMessage('Product title is required')
    .isLength({ min: 5, max: 100 }).withMessage('Title must be between 5 and 100 characters')
    .trim(),
  check('description')
    .notEmpty().withMessage('Product description is required')
    .isLength({ min: 10, max: 1000 }).withMessage('Description must be between 10 and 1000 characters')
    .trim(),
  check('category')
    .notEmpty().withMessage('Category is required')
    .isIn([
      'Books',
      'Lab Coats',
      'Drafter',
      'Scientific Calculator',
      'Electronics',
      'Hostel Essentials',
      'Bicycle',
      'Furniture',
      'Others'
    ]).withMessage('Please select a valid product category'),
  check('originalPrice')
    .notEmpty().withMessage('Original price is required')
    .isFloat({ min: 0 }).withMessage('Original price must be a positive number'),
  check('sellingPrice')
    .notEmpty().withMessage('Selling price is required')
    .isFloat({ min: 0 }).withMessage('Selling price must be a positive number')
    .custom((value, { req }) => {
      if (Number(value) > Number(req.body.originalPrice)) {
        throw new Error('Selling price must be less than or equal to the original price');
      }
      return true;
    }),
  check('condition')
    .notEmpty().withMessage('Product condition is required')
    .isIn(['New', 'Like New', 'Good', 'Fair']).withMessage('Please select a valid condition state'),
  check('location')
    .notEmpty().withMessage('Campus meeting location is required')
    .trim()
];

// Validation Rules for Listing updates (all parameters optional)
const productUpdateValidation = [
  check('title')
    .optional()
    .isLength({ min: 5, max: 100 }).withMessage('Title must be between 5 and 100 characters')
    .trim(),
  check('description')
    .optional()
    .isLength({ min: 10, max: 1000 }).withMessage('Description must be between 10 and 1000 characters')
    .trim(),
  check('category')
    .optional()
    .isIn([
      'Books',
      'Lab Coats',
      'Drafter',
      'Scientific Calculator',
      'Electronics',
      'Hostel Essentials',
      'Bicycle',
      'Furniture',
      'Others'
    ]).withMessage('Please select a valid product category'),
  check('originalPrice')
    .optional()
    .isFloat({ min: 0 }).withMessage('Original price must be a positive number'),
  check('sellingPrice')
    .optional()
    .isFloat({ min: 0 }).withMessage('Selling price must be a positive number')
    .custom((value, { req }) => {
      // If originalPrice is not passed, we skip relative check or compare against previous (validated at DB level)
      if (req.body.originalPrice && Number(value) > Number(req.body.originalPrice)) {
        throw new Error('Selling price must be less than or equal to the original price');
      }
      return true;
    }),
  check('condition')
    .optional()
    .isIn(['New', 'Like New', 'Good', 'Fair']).withMessage('Please select a valid condition state'),
  check('location')
    .optional()
    .notEmpty().withMessage('Campus meeting location cannot be empty')
    .trim()
];

// --- API Router Registrations (All Protected) ---

// GET /api/products/my/listings (User listings - MUST be declared before /:id)
router.get('/my/listings', protect, ProductController.getMyListings);

// POST /api/products (Create Listing with image uploading)
router.post(
  '/',
  protect,
  uploadProductImages,
  productCreateValidation,
  validate,
  ProductController.createProduct
);

// GET /api/products (Browse all listings)
router.get('/', protect, ProductController.getAllProducts);

// GET /api/products/:id (Get details of single product)
router.get('/:id', protect, ProductController.getProductById);

// PUT /api/products/:id (Update product details)
router.put(
  '/:id',
  protect,
  uploadProductImages,
  productUpdateValidation,
  validate,
  ProductController.updateProduct
);

// DELETE /api/products/:id (Delete product listing)
router.delete('/:id', protect, ProductController.deleteProduct);

// PATCH /api/products/:id/sold (Mark listing as Sold)
router.patch('/:id/sold', protect, ProductController.markAsSold);

export default router;
