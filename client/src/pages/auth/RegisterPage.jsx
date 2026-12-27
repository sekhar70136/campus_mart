import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.js';
import { useToast } from '../../hooks/useToast.js';
import Input from '../../components/Input.jsx';
import Button from '../../components/Button.jsx';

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
      addToast('Account created successfully!', 'success');
      navigate('/products');
    } catch (err) {
      setApiError(err.message || 'Registration failed. Please verify entered values.');
    }
  };

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Create your account</h1>

      {apiError && (
        <div role="alert" className="p-3 bg-red-50 border border-red-200 text-xs font-semibold text-red-600 rounded-md">
          {apiError}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Full name */}
          <Input
            label="Full name"
            required
            placeholder="Your name"
            error={errors.fullName}
            {...register('fullName', {
              required: 'Full name is required',
              minLength: { value: 2, message: 'Name must be at least 2 characters' },
            })}
          />

          {/* Email address */}
          <Input
            label="Email address"
            type="email" autoComplete="email"
            required
            placeholder="student@college.edu"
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
            type="password" autoComplete="new-password"
            required
            placeholder="At least 8 characters"
            error={errors.password}
            {...register('password', {
              required: 'Password is required',
              minLength: { value: 8, message: 'Password must be at least 8 characters' },
            })}
          />

          {/* Mobile number */}
          <Input
            label="Mobile number"
            type="tel"
            required
            placeholder="10-digit number"
            error={errors.mobileNumber}
            {...register('mobileNumber', {
              required: 'Mobile number is required',
              pattern: {
                value: /^[0-9]{10}$/,
                message: 'Please enter a valid 10-digit mobile number',
              },
            })}
          />

          {/* Roll number */}
          <Input
            label="Roll number"
            required
            placeholder="CS23B101"
            error={errors.rollNumber}
            {...register('rollNumber', {
              required: 'Roll number is required',
            })}
          />

          {/* College Name */}
          <div className="flex flex-col space-y-1.5 w-full">
            <label htmlFor="college" className="text-sm font-semibold text-slate-700">
              College <span className="text-red-500">*</span>
            </label>
            <select id="college" required
              className={`w-full px-3 py-3 text-sm bg-white border rounded-xl focus:outline-none focus:ring-1 focus:ring-brand-500 focus:border-brand-500 transition duration-150 ${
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

          {/* Department */}
          <Input
            label="Department"
            required
            placeholder="Computer Science"
            error={errors.branch}
            {...register('branch', {
              required: 'Branch name is required',
            })}
          />

          {/* Year of study */}
          <div className="flex flex-col space-y-1.5 w-full">
            <label htmlFor="year" className="text-sm font-semibold text-slate-700">
              Year of study <span className="text-red-500">*</span>
            </label>
            <select id="year" required
              className={`w-full px-3 py-3 text-sm bg-white border rounded-xl focus:outline-none focus:ring-1 focus:ring-brand-500 focus:border-brand-500 transition duration-150 ${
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
          Create account
        </Button>
      </form>

      <div className="text-center text-sm text-slate-500">
        Already have an account?{' '}
        <Link
          to="/login"
          className="font-semibold text-brand-500 hover:text-brand-600 transition"
        >
          Sign in
        </Link>
      </div>
    </div>
  );
};

export default RegisterPage;
