import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, useParams } from 'react-router-dom';
import productService from '../../services/productService.js';
import { useAuth } from '../../hooks/useAuth.js';
import { useToast } from '../../hooks/useToast.js';
import Input from '../../components/Input.jsx';
import TextArea from '../../components/TextArea.jsx';
import Button from '../../components/Button.jsx';
import Loader from '../../components/Loader.jsx';
import { Edit, Upload, X, ArrowLeft } from 'lucide-react';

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

const EditListingPage = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState('');
  const [existingImages, setExistingImages] = useState([]);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);

  const serverUrl = import.meta.env.VITE_SERVER_URL || window.location.origin;

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
    watch,
  } = useForm();

  const originalPriceVal = watch('originalPrice');

  useEffect(() => {
    const fetchListing = async () => {
      try {
        const response = await productService.getProductById(id);
        if (response.success) {
          const product = response.product;
          
          // Ownership verification check
          if (product.seller?._id !== user?._id) {
            addToast('Not authorized! You do not own this listing', 'error');
            return navigate('/products');
          }

          setExistingImages(product.images);
          
          // Pre-populate fields
          reset({
            title: product.title,
            description: product.description,
            category: product.category,
            originalPrice: product.originalPrice,
            sellingPrice: product.sellingPrice,
            location: product.location,
            condition: product.condition,
          });
        }
      } catch {
        addToast('Failed to load listing details.', 'error');
        navigate('/products');
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchListing();
    }
  }, [id, user, reset, addToast, navigate]);

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    setApiError('');

    // Limit files upload
    if (selectedFiles.length + files.length > 5) {
      setApiError('Maximum upload count exceeded. You can upload up to 5 images.');
      addToast('Limit exceeded: Max 5 images allowed', 'error');
      return;
    }

    const validFiles = [];
    const validPreviews = [];

    for (const file of files) {
      if (file.size > 5 * 1024 * 1024) {
        setApiError(`File "${file.name}" exceeds the 5MB size limit.`);
        addToast('File too large: Max size is 5MB', 'error');
        continue;
      }

      const isImage = /image\/(jpeg|jpg|png)/.test(file.type);
      if (!isImage) {
        setApiError(`File "${file.name}" has an invalid format. Only JPG, JPEG, and PNG are allowed.`);
        addToast('Images only!', 'error');
        continue;
      }

      validFiles.push(file);
      validPreviews.push(URL.createObjectURL(file));
    }

    setSelectedFiles((prev) => [...prev, ...validFiles]);
    setImagePreviews((prev) => [...prev, ...validPreviews]);
  };

  const handleRemoveNewImage = (index) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
    URL.revokeObjectURL(imagePreviews[index]);
    setImagePreviews((prev) => prev.filter((_, i) => i !== index));
  };

  const onSubmit = async (data) => {
    setApiError('');

    const formData = new FormData();
    formData.append('title', data.title);
    formData.append('description', data.description);
    formData.append('category', data.category);
    formData.append('originalPrice', data.originalPrice);
    formData.append('sellingPrice', data.sellingPrice);
    formData.append('condition', data.condition);
    formData.append('location', data.location);

    // Append new image files if selected
    if (selectedFiles.length > 0) {
      selectedFiles.forEach((file) => {
        formData.append('images', file);
      });
    }

    try {
      const response = await productService.updateProduct(id, formData);
      if (response.success) {
        addToast('Listing updated successfully!', 'success');
        navigate(`/products/${id}`);
      }
    } catch (err) {
      setApiError(err.response?.data?.message || 'Failed to update listing.');
      addToast('Failed to save changes.', 'error');
    }
  };

  if (loading) return <Loader text="Loading listing details..." />;

  return (
    <div className="max-w-3xl mx-auto bg-white border border-slate-200 rounded-lg p-6 space-y-6 text-left my-8 shadow-sm">
      <div className="flex items-center space-x-3 border-b border-slate-100 pb-4">
        <button
          onClick={() => navigate(`/products/${id}`)}
          className="text-slate-400 hover:text-slate-600 focus:outline-none"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h2 className="text-xl font-extrabold text-slate-800 flex items-center space-x-2">
          <Edit className="w-5 h-5 text-brand-500" />
          <span>Edit Product Listing</span>
        </h2>
      </div>

      {apiError && (
        <div className="p-3 bg-red-50 border border-red-200 text-xs font-semibold text-red-600 rounded-md">
          {apiError}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Title */}
          <Input
            label="Product Title"
            required
            placeholder="Engineering Physics Textbook"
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
            placeholder="Describe the usage condition..."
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
              className="px-3 py-2 text-sm bg-white border border-slate-300 rounded focus:outline-none focus:ring-1 focus:ring-brand-500"
              {...register('category', { required: 'Please select category' })}
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Condition */}
          <div className="flex flex-col space-y-1.5 w-full">
            <label className="text-sm font-semibold text-slate-700">
              Condition <span className="text-red-500">*</span>
            </label>
            <select
              className="px-3 py-2 text-sm bg-white border border-slate-300 rounded focus:outline-none"
              {...register('condition', { required: 'Please select condition' })}
            >
              {CONDITIONS.map((cond) => (
                <option key={cond} value={cond}>
                  {cond}
                </option>
              ))}
            </select>
          </div>

          {/* Original Price */}
          <Input
            label="Original Price (INR)"
            type="number"
            required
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
            error={errors.sellingPrice}
            {...register('sellingPrice', {
              required: 'Selling price is required',
              min: { value: 0, message: 'Price cannot be negative' },
              validate: (value) =>
                Number(value) <= Number(originalPriceVal) ||
                'Selling price must be less than or equal to the original price',
            })}
          />

          {/* Location */}
          <Input
            label="Campus Meet Location"
            required
            error={errors.location}
            className="md:col-span-2"
            {...register('location', { required: 'Location is required' })}
          />
        </div>

        {/* Existing Images Display */}
        {existingImages.length > 0 && selectedFiles.length === 0 && (
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700 block">
              Active Listing Images
            </label>
            <div className="flex flex-wrap gap-4">
              {existingImages.map((img, index) => (
                <div key={index} className="w-20 aspect-[4/3] rounded border border-slate-200 overflow-hidden bg-slate-50">
                  <img
                    src={img.startsWith('http') ? img : `${serverUrl}${img}`}
                    alt={`Existing img ${index}`}
                    className="w-full h-full object-cover"
                  />
                </div>
              ))}
            </div>
            <p className="text-[10px] text-slate-400 italic">
              Uploading new files below will overwrite active images list.
            </p>
          </div>
        )}

        {/* Image Upload section */}
        <div className="space-y-3">
          <label className="text-sm font-semibold text-slate-700 block">
            Upload Replacement Images (Max 5)
          </label>
          <div className="flex flex-wrap gap-4">
            {imagePreviews.map((preview, index) => (
              <div key={index} className="relative w-24 h-24 rounded border border-slate-200 overflow-hidden">
                <img src={preview} alt={`Upload Preview ${index}`} className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => handleRemoveNewImage(index)}
                  className="absolute top-1 right-1 bg-red-600 text-white rounded-full p-0.5"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}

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
        </div>

        {/* Submit Actions */}
        <div className="pt-4 border-t border-slate-100 flex justify-end">
          <Button
            type="submit"
            variant="primary"
            className="px-6"
            loading={isSubmitting}
          >
            Save Changes
          </Button>
        </div>
      </form>
    </div>
  );
};

export default EditListingPage;
