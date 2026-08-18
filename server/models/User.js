import crypto from 'crypto';
import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
      minlength: [2, 'Full name must be at least 2 characters'],
      maxlength: [50, 'Full name cannot exceed 50 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email address is required'],
      unique: true,
      trim: true,
      lowercase: true,
      index: true,
      match: [
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        'Please provide a valid email address',
      ],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [8, 'Password must be at least 8 characters'],
      select: false, // Automatically excludes this field from queries by default
    },
    mobileNumber: {
      type: String,
      required: [true, 'Mobile number is required'],
      trim: true,
      match: [
        /^[0-9]{10}$/,
        'Please enter a valid 10-digit mobile number',
      ],
    },
    rollNumber: {
      type: String,
      required: [true, 'Roll number is required'],
      trim: true,
    },
    college: {
      type: String,
      required: [true, 'College is required'],
      trim: true,
    },
    branch: {
      type: String,
      required: [true, 'Branch is required'],
      trim: true,
    },
    year: {
      type: String,
      required: [true, 'Academic year is required'],
      trim: true,
    },
    profilePicture: {
      type: String,
      default: '',
    },
    averageRating: {
      type: Number,
      default: 0,
      min: [0, 'Rating cannot be negative'],
      max: [5, 'Rating cannot exceed 5'],
    },
    totalReviews: {
      type: Number,
      default: 0,
      min: [0, 'Total reviews count cannot be negative'],
    },
    resetPasswordToken: {
      type: String,
      default: null,
    },
    resetPasswordExpire: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true, // Auto-creates createdAt and updatedAt
  }
);

// Prevent field formatting issues when returning JSON representations
userSchema.set('toJSON', {
  transform: (doc, ret) => {
    delete ret.__v;
    return ret;
  },
});

const User = mongoose.models.User || mongoose.model('User', userSchema);

const memoryUsers = new Map();

const isMongoAvailable = () => mongoose.connection.readyState === 1;

const createMemoryUserDoc = (data) => {
  const userId = data._id || new mongoose.Types.ObjectId();
  const userDoc = {
    _id: userId,
    ...data,
    email: data.email?.toLowerCase?.() || data.email,
    createdAt: data.createdAt || new Date(),
    updatedAt: data.updatedAt || new Date(),
    save: async function save() {
      this.updatedAt = new Date();
      memoryUsers.set(this._id, { ...this });
      return this;
    },
    toJSON: function toJSON() {
      const clone = { ...this };
      delete clone.save;
      delete clone.toJSON;
      return clone;
    },
  };

  Object.defineProperty(userDoc, 'id', {
    enumerable: true,
    configurable: true,
    get: function getId() {
      return this._id?.toString?.() || this._id;
    },
  });

  memoryUsers.set(userId.toString(), userDoc);
  return userDoc;
};

const wrapQueryResult = (result) => {
  const promise = Promise.resolve(result);
  promise.select = () => promise;
  return promise;
};

const matchesCriteria = (doc, criteria = {}) => Object.entries(criteria).every(([key, value]) => {
  if (value === undefined || value === null) return doc[key] === value;
  if (typeof value === 'string') return (doc[key] || '').toString().toLowerCase() === value.toString().toLowerCase();
  return (doc[key] || '').toString() === value.toString();
});

if (!isMongoAvailable()) {
  User.create = async (data) => createMemoryUserDoc(data);
  User.findOne = (criteria = {}) => {
    const result = Array.from(memoryUsers.values()).find((doc) => matchesCriteria(doc, criteria)) || null;
    return wrapQueryResult(result);
  };
  User.findById = (id) => wrapQueryResult(memoryUsers.get(id) || null);
}

export default User;
