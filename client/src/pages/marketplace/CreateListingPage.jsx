import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import productService from '../../services/productService.js';
import { useToast } from '../../context/ToastContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import Input from '../../components/Input.jsx';
import TextArea from '../../components/TextArea.jsx';
import Button from '../../components/Button.jsx';
import { PlusCircle, Upload, X, ArrowLeft } from 'lucide-react';

const CATEGORIES = [
  'Books',
  'Lab Coats',
  'Drafter',
  'Scientific Calculator',
  'Electronics',
  'Hostel Essentials',
  'Bicycle',
  'Furniture',
  'Others',
];

const CONDITIONS = ['New', 'Like New', 'Good', 'Fair'];

const CreateListingPage = () => {
  const { addToast } = useToast();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [apiError, setApiError] = useState('');

  const [selectedFiles, setSelectedFiles] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    watch,
  } = useForm({
    defaultValues: {
      category: '',
      condition: '',
    },
  });

  const originalPriceVal = watch('originalPrice');

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    setApiError('');

    // Check maximum upload counts (max 5 images)
    if (selectedFiles.length + files.length > 5) {
      setApiError('Maximum upload count exceeded. You can upload up to 5 images.');
      addToast('Limit exceeded: Max 5 images allowed', 'error');
      return;
    }

    const validFiles = [];
    const validPreviews = [];

    for (const file of files) {
      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        setApiError(`File "${file.name}" exceeds the 5MB size limit.`);
        addToast('File too large: Max size is 5MB', 'error');
        continue;
      }

      // Validate file format
      const isImage = /image\/(jpeg|jpg|png)/.test(file.type);
      if (!isImage) {
        setApiError(`File "${file.name}" has an invalid format. Only JPG, JPEG, and PNG are allowed.`);
        addToast('Invalid file format. Images only!', 'error');
        continue;
      }

      validFiles.push(file);
      validPreviews.push(URL.createObjectURL(file));
    }

    setSelectedFiles((prev) => [...prev, ...validFiles]);
    setImagePreviews((prev) => [...prev, ...validPreviews]);
  };

  const handleRemoveImage = (index) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
    // Revoke the object URL to avoid memory leaks
    URL.revokeObjectURL(imagePreviews[index]);
    setImagePreviews((prev) => prev.filter((_, i) => i !== index));
  };

  const onSubmit = async (data) => {
    setApiError('');

    if (!isAuthenticated) {
      setApiError('Not authorized. Please login to create a product listing.');
      addToast('Please login to publish a listing', 'error');
      return;
    }

    if (selectedFiles.length === 0) {
      setApiError('Please select at least one image listing description.');
      addToast('Upload at least one image description', 'error');
      return;
    }

    const formData = new FormData();
    formData.append('title', data.title);
    formData.append('description', data.description);
    formData.append('category', data.category);
    formData.append('originalPrice', data.originalPrice);
    formData.append('sellingPrice', data.sellingPrice);
    formData.append('condition', data.condition);
    formData.append('location', data.location);

    // Append image uploads
    selectedFiles.forEach((file) => {
      formData.append('images', file);
    });

    try {
      const response = await productService.createProduct(formData);
      if (response.success) {
        addToast('Product listing created successfully!', 'success');
        navigate(`/products/${response.product._id}`);
      }
    } catch (err) {
      setApiError(err.response?.data?.message || 'Failed to create listing.');
      addToast('Upload failed. Please verify form values.', 'error');
    }
  };

  return (
    <div className="max-w-3xl mx-auto bg-white border border-slate-200 rounded-lg p-6 space-y-6 text-left my-8 shadow-sm">
      <div className="flex items-center space-x-3 border-b border-slate-100 pb-4">
        <button
          onClick={() => navigate('/products')}
          className="text-slate-400 hover:text-slate-600 focus:outline-none"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h2 className="text-xl font-extrabold text-slate-800 flex items-center space-x-2">
          <PlusCircle className="w-5 h-5 text-brand-500" />
          <span>Create Product Listing</span>
        </h2>
      </div>

      {apiError && (
        <div className="p-3 bg-red-50 border border-red-200 text-xs font-semibold text-red-600 rounded-md">
          {apiError}
        </div>
      )}

      {!isAuthenticated && (
        <div className="p-3 bg-yellow-50 border border-yellow-200 text-xs font-semibold text-yellow-700 rounded-md">
          You must be logged in to create a listing. <button onClick={() => navigate('/login')} className="font-bold text-brand-500 underline">Login</button> or <button onClick={() => navigate('/register')} className="font-bold text-brand-500 underline">Register</button>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Title */}
          <Input
            label="Product Title"
            required
            placeholder="Engineering Physics Textbook - Semester 1"
            error={errors.title}
            className="md:col-span-2"
            {...register('title', {
              required: 'Product title is required',
              minLength: { value: 5, message: 'Title must be at least 5 characters' },
              maxLength: { value: 100, message: 'Title cannot exceed 100 characters' },
            })}
          />

          {/* Description */}
          <TextArea
            label="Listing Description"
            required
            placeholder="Describe the condition, usage, and any defects. E.g., 'Textbook is in good condition, no written marks, includes formula sheets.'"
            error={errors.description}
            className="md:col-span-2"
            {...register('description', {
              required: 'Description is required',
              minLength: { value: 10, message: 'Description must be at least 10 characters' },
              maxLength: { value: 1000, message: 'Description cannot exceed 1000 characters' },
            })}
          />

          {/* Category */}
          <div className="flex flex-col space-y-1.5 w-full">
            <label className="text-sm font-semibold text-slate-700">
              Category <span className="text-red-500">*</span>
            </label>
            <select
              className={`px-3 py-2 text-sm bg-white border rounded focus:outline-none focus:ring-1 focus:ring-brand-500 focus:border-brand-500 transition duration-150 ${
                errors.category ? 'border-red-500' : 'border-slate-300'
              }`}
              {...register('category', { required: 'Please select a category' })}
            >
              <option value="">Select Category</option>
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            {errors.category && (
              <span className="text-xs text-red-500 font-medium">
                {errors.category.message}
              </span>
            )}
          </div>

          {/* Condition */}
          <div className="flex flex-col space-y-1.5 w-full">
            <label className="text-sm font-semibold text-slate-700">
              Condition <span className="text-red-500">*</span>
            </label>
            <select
              className={`px-3 py-2 text-sm bg-white border rounded focus:outline-none focus:ring-1 focus:ring-brand-500 focus:border-brand-500 transition duration-150 ${
                errors.condition ? 'border-red-500' : 'border-slate-300'
              }`}
              {...register('condition', { required: 'Please select condition status' })}
            >
              <option value="">Select Condition</option>
              {CONDITIONS.map((cond) => (
                <option key={cond} value={cond}>
                  {cond}
                </option>
              ))}
            </select>
            {errors.condition && (
              <span className="text-xs text-red-500 font-medium">
                {errors.condition.message}
              </span>
            )}
          </div>

          {/* Original Price */}
          <Input
            label="Original Price (INR)"
            type="number"
            required
            placeholder="1200"
            error={errors.originalPrice}
            {...register('originalPrice', {
              required: 'Original price is required',
              min: { value: 0, message: 'Price cannot be negative' },
            })}
          />

          {/* Selling Price */}
          <Input
            label="Selling Price (INR)"
            type="number"
            required
            placeholder="600"
            error={errors.sellingPrice}
            {...register('sellingPrice', {
              required: 'Selling price is required',
              min: { value: 0, message: 'Price cannot be negative' },
              validate: (value) =>
                Number(value) <= Number(originalPriceVal) ||
                'Selling price must be less than or equal to the original price',
            })}
          />

          {/* Campus Location */}
          <Input
            label="Campus Meet Location"
            required
            placeholder="Hostel Room 104, Library Cafe, ME Department Lobby"
            error={errors.location}
            className="md:col-span-2"
            {...register('location', {
              required: 'Campus meet location is required',
            })}
          />
        </div>

        {/* Upload Images Section */}
        <div className="space-y-3">
          <label className="text-sm font-semibold text-slate-700 block">
            Upload Images (Max 5) <span className="text-red-500">*</span>
          </label>
          
          <div className="flex flex-wrap gap-4">
            {/* Previews */}
            {imagePreviews.map((preview, index) => (
              <div key={index} className="relative w-24 h-24 rounded border border-slate-200 overflow-hidden">
                <img src={preview} alt={`Preview ${index}`} className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => handleRemoveImage(index)}
                  className="absolute top-1 right-1 bg-red-600 text-white rounded-full p-0.5 hover:bg-red-700 focus:outline-none"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}

            {/* Upload Button Box */}
            {selectedFiles.length < 5 && (
              <label className="w-24 h-24 border-2 border-dashed border-slate-300 rounded flex flex-col items-center justify-center cursor-pointer hover:border-brand-500 hover:bg-slate-50 transition duration-150">
                <Upload className="w-6 h-6 text-slate-400" />
                <span className="text-[10px] font-bold text-slate-500 mt-1 uppercase">Upload</span>
                <input
                  type="file"
                  multiple
                  accept="image/jpeg,image/png,image/jpg"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
            )}
          </div>
          <p className="text-xs text-slate-400">
            JPG, JPEG or PNG formats allowed. Maximum size: 5MB per image.
          </p>
        </div>

        {/* Action Trigger */}
        <div className="pt-4 border-t border-slate-100 flex justify-end">
          <Button
            type="submit"
            variant="primary"
            className="flex items-center space-x-1.5 px-6"
            loading={isSubmitting}
          >
            <span>Publish Listing</span>
          </Button>
        </div>
      </form>
    </div>
  );
};

export default CreateListingPage;
