import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.js';
import { useToast } from '../../hooks/useToast.js';
import Input from '../../components/Input.jsx';
import Button from '../../components/Button.jsx';

const LoginPage = () => {
  const { login } = useAuth();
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
      await login(data);
      addToast('Welcome back to Campus Mart!', 'success');
      navigate('/products');
    } catch (err) {
      setApiError(err.message || 'Login failed. Please verify credentials.');
      addToast('Login failed. Check your email and password.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-center text-2xl font-extrabold text-slate-800 flex items-center justify-center space-x-2">
          <span>Welcome back</span>
        </h2>
        <p className="mt-1 text-center text-xs text-slate-500">
          Sign in to browse listings and message students.
        </p>
      </div>

      {apiError && (
        <div className="p-3 bg-red-50 border border-red-200 text-xs font-semibold text-red-600 rounded-md">
          {apiError}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* Email Field */}
        <Input
          label="Email Address"
          type="email"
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

        {/* Password Field */}
        <Input
          label="Password"
          type="password"
          required
          placeholder="••••••••"
          error={errors.password}
          {...register('password', {
            required: 'Password is required',
          })}
        />

        {/* Submit */}
        <Button
          type="submit"
          variant="primary"
          className="w-full py-2.5 mt-2"
          loading={isSubmitting}
        >
          Sign in
        </Button>
      </form>

      <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-100">
        <Link
          to="/forgot-password"
          className="font-semibold text-brand-500 hover:text-brand-600 transition"
        >
          Forgot password?
        </Link>
        <span className="text-slate-500">
          New here?{' '}
          <Link
            to="/register"
            className="font-semibold text-brand-500 hover:text-brand-600 transition"
          >
            Create account
          </Link>
        </span>
      </div>
    </div>
  );
};

export default LoginPage;
