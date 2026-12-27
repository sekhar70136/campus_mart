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
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Welcome back</h1>

      {apiError && (
        <div role="alert" className="p-3 bg-red-50 border border-red-200 text-xs font-semibold text-red-600 rounded-md">
          {apiError}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* Email Field */}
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

        {/* Password Field */}
        <Input
          label="Password"
          type="password" autoComplete="current-password"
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

      <div className="flex flex-wrap gap-3 items-center justify-between text-sm">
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
