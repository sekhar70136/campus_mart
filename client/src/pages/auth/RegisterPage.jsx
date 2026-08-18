import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import Input from '../../components/Input.jsx';
import Button from '../../components/Button.jsx';
import { UserPlus } from 'lucide-react';

const RegisterPage = () => {
  const { register: registerUser } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const [apiError, setApiError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm();

  const onSubmit = async (data) => {
    setApiError('');
    try {
      await registerUser(data);
      localStorage.removeItem('token');
      addToast('Account created successfully! Please login.', 'success');
      navigate('/login');
    } catch (err) {
      setApiError(err.message || 'Registration failed. Please verify entered values.');
      addToast('Registration failed. Please check the form errors.', 'error');
    }
  };

  return (
    <div className="space-y-6 max-w-lg mx-auto">
      <div>
        <h2 className="text-center text-2xl font-extrabold text-slate-800 flex items-center justify-center space-x-2">
          <UserPlus className="w-6 h-6 text-brand-500" />
          <span>Create Student Account</span>
        </h2>
        <p className="mt-1 text-center text-xs text-slate-500">
          Register with your details to trade within the student community
        </p>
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

          {/* Email Address */}
          <Input
            label="Email Address"
            type="email"
            required
            placeholder="john.doe@college.edu"
            error={errors.email}
            {...register('email', {
              required: 'Email address is required',
              pattern: {
                value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                message: 'Please enter a valid email address',
              },
            })}
          />

          {/* Password */}
          <Input
            label="Password"
            type="password"
            required
            placeholder="••••••••"
            error={errors.password}
            {...register('password', {
              required: 'Password is required',
              minLength: { value: 8, message: 'Password must be at least 8 characters' },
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

          {/* College Name */}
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
        <Button
          type="submit"
          variant="primary"
          className="w-full py-2.5 mt-4"
          loading={isSubmitting}
        >
          Create Account
        </Button>
      </form>

      <div className="text-center text-xs pt-4 border-t border-slate-100 text-slate-500">
        Already have an account?{' '}
        <Link
          to="/login"
          className="font-semibold text-brand-500 hover:text-brand-600 transition"
        >
          Login here
        </Link>
      </div>
    </div>
  );
};

export default RegisterPage;
