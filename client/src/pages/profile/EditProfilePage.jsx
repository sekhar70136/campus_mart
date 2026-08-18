import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import userService from '../../services/userService.js';
import Input from '../../components/Input.jsx';
import Button from '../../components/Button.jsx';
import { ArrowLeft, Save } from 'lucide-react';

const EditProfilePage = () => {
  const { user, updateUserLocal } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const [apiError, setApiError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      fullName: user?.fullName || '',
      mobileNumber: user?.mobileNumber || '',
      rollNumber: user?.rollNumber || '',
      college: user?.college || '',
      branch: user?.branch || '',
      year: user?.year || '',
    },
  });

  const onSubmit = async (data) => {
    setApiError('');
    try {
      const response = await userService.updateProfile(data);
      if (response.success) {
        // Sync local auth context with updated user context
        updateUserLocal(response.user);
        addToast('Profile updated successfully!', 'success');
        navigate('/profile/me');
      }
    } catch (err) {
      setApiError(err.response?.data?.message || 'Failed to update profile.');
      addToast('Profile update failed.', 'error');
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-6">
      <div className="flex items-center space-x-3 border-b border-slate-100 pb-4">
        <button
          onClick={() => navigate('/profile/me')}
          className="text-slate-400 hover:text-slate-600 focus:outline-none"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h2 className="text-lg font-extrabold text-slate-800">Edit Profile Details</h2>
      </div>

      {apiError && (
        <div className="p-3 bg-red-50 border border-red-200 text-xs font-semibold text-red-600 rounded-md">
          {apiError}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Full Name */}
          <Input
            label="Full Name"
            required
            placeholder="John Doe"
            error={errors.fullName}
            {...register('fullName', {
              required: 'Full name is required',
              minLength: { value: 2, message: 'Name must be at least 2 characters' },
            })}
          />

          {/* Mobile Number */}
          <Input
            label="Mobile Number"
            type="tel"
            required
            placeholder="9876543210"
            error={errors.mobileNumber}
            {...register('mobileNumber', {
              required: 'Mobile number is required',
              pattern: {
                value: /^[0-9]{10}$/,
                message: 'Please enter a valid 10-digit mobile number',
              },
            })}
          />

          {/* Roll Number */}
          <Input
            label="Roll Number"
            required
            placeholder="CS23B101"
            error={errors.rollNumber}
            {...register('rollNumber', {
              required: 'Roll number is required',
            })}
          />

          {/* College */}
          <div className="flex flex-col space-y-1.5 w-full">
            <label className="text-sm font-semibold text-slate-700">
              College <span className="text-red-500">*</span>
            </label>
            <select
              className={`px-3 py-2 text-sm bg-white border rounded focus:outline-none focus:ring-1 focus:ring-brand-500 focus:border-brand-500 transition duration-150 ${
                errors.college ? 'border-red-500' : 'border-slate-300'
              }`}
              {...register('college', { required: 'Please select your college' })}
            >
               <option value="">Select College</option>
               <option value="JNTU Kakinada">JNTU Kakinada</option>
               <option value="JNTU Anantapur">JNTU Anantapur</option>
               <option value="JNTU Vizianagaram">JNTU Vizianagaram</option>
               <option value="SRKR">SRKR</option>
               <option value="PR Siddhartha">PR Siddhartha</option>
               <option value="Krishna Institute of Technology">Krishna Institute of Technology</option>
               <option value="RVR JC">RVR JC</option>
               <option value="GMRIT">GMRIT</option>
               <option value="ANITS">ANITS</option>
               <option value="GRIET">GRIET</option>
               <option value="MVGR">MVGR</option>
               <option value="VIIT">VIIT</option>
            </select>
            {errors.college && (
              <span className="text-xs text-red-500 font-medium">
                {errors.college.message}
              </span>
            )}
          </div>

          {/* Branch / Department */}
          <Input
            label="Branch / Department"
            required
            placeholder="Computer Science"
            error={errors.branch}
            {...register('branch', {
              required: 'Branch name is required',
            })}
          />

          {/* Academic Year */}
          <div className="flex flex-col space-y-1.5 w-full">
            <label className="text-sm font-semibold text-slate-700">
              Academic Year <span className="text-red-500">*</span>
            </label>
            <select
              className={`px-3 py-2 text-sm bg-white border rounded focus:outline-none focus:ring-1 focus:ring-brand-500 focus:border-brand-500 transition duration-150 ${
                errors.year ? 'border-red-500' : 'border-slate-300'
              }`}
              {...register('year', { required: 'Please select academic year' })}
            >
              <option value="">Select Year</option>
              <option value="1st Year">1st Year</option>
              <option value="2nd Year">2nd Year</option>
              <option value="3rd Year">3rd Year</option>
              <option value="4th Year">4th Year</option>
              <option value="Postgraduate">Postgraduate</option>
            </select>
            {errors.year && (
              <span className="text-xs text-red-500 font-medium">
                {errors.year.message}
              </span>
            )}
          </div>
        </div>

        {/* Submit */}
        <div className="flex justify-end pt-4 border-t border-slate-100">
          <Button
            type="submit"
            variant="primary"
            className="flex items-center space-x-1.5"
            loading={isSubmitting}
          >
            <Save className="w-4 h-4" />
            <span>Save Changes</span>
          </Button>
        </div>
      </form>
    </div>
  );
};

export default EditProfilePage;
