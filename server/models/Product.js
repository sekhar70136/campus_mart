import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
  {
    seller: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Seller reference is required'],
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Product title is required'],
      trim: true,
      index: true,
      minlength: [5, 'Title must be at least 5 characters'],
      maxlength: [100, 'Title cannot exceed 100 characters'],
    },
    description: {
      type: String,
      required: [true, 'Product description is required'],
      trim: true,
      minlength: [10, 'Description must be at least 10 characters'],
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
    },
    category: {
      type: String,
      required: [true, 'Product category is required'],
      index: true,
      enum: {
        values: [
          'Books',
          'Lab Coats',
          'Drafter',
          'Scientific Calculator',
          'Electronics',
          'Hostel Essentials',
          'Bicycle',
          'Furniture',
          'Others',
        ],
        message: '{VALUE} is not a valid category',
      },
    },
    originalPrice: {
      type: Number,
      required: [true, 'Original price is required'],
      min: [0, 'Original price cannot be negative'],
    },
    sellingPrice: {
      type: Number,
      required: [true, 'Selling price is required'],
      min: [0, 'Selling price cannot be negative'],
      validate: {
        validator: function (value) {
          // 'this' refers to the document in validation context
          return value <= this.originalPrice;
        },
        message: 'Selling price must be less than or equal to original price',
      },
    },
    condition: {
      type: String,
      required: [true, 'Product condition is required'],
      enum: {
        values: ['New', 'Like New', 'Good', 'Fair'],
        message: '{VALUE} is not a valid condition format',
      },
    },
    images: {
      type: [String],
      required: [true, 'At least one product image is required'],
      validate: {
        validator: function (val) {
          return val.length > 0;
        },
        message: 'Please upload at least one image',
      },
    },
    college: {
      type: String,
      required: [true, 'College info is required'],
      trim: true,
      index: true,
    },
    location: {
      type: String,
      required: [true, 'Location inside campus is required'],
      trim: true,
    },
    viewsCount: { type: Number, default: 0 },
    status: {
      type: String,
      required: [true, 'Product status is required'],
      index: true,
      enum: {
        values: ['Available', 'Sold'],
        message: '{VALUE} is not a valid status pattern',
      },
      default: 'Available',
    },
  },
  {
    timestamps: true,
  }
);

// Compound text index to support search queries on title and description
productSchema.index({ title: 'text', description: 'text' });

productSchema.set('toJSON', {
  transform: (doc, ret) => {
    delete ret.__v;
    return ret;
  },
});

const Product = mongoose.model('Product', productSchema);

export default Product;
