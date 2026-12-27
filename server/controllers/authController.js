import nodemailer from 'nodemailer';
import crypto from 'crypto';
import User from '../models/User.js';
import HashService from '../services/hashService.js';
import JwtService from '../services/jwtService.js';
import asyncHandler from '../utils/asyncHandler.js';

/**
 * Controller to handle all Student Authentication and Profile actions.
 */
class AuthController {
  
  /**
   * Helper to set JWT token in HttpOnly Cookie.
   */
  static _setTokenCookie(res, token) {
    const isProduction = process.env.NODE_ENV === 'production';
    res.cookie('token', token, {
      httpOnly: true,
      secure: isProduction,
      // Use 'lax' to allow cookie on top-level navigation and dev cross-origin requests
      sameSite: 'lax',
      path: '/',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 Days
    });
  }

  /**
   * Registers a new student account.
   * POST /api/auth/register
   */
  static register = asyncHandler(async (req, res) => {
    const {
      fullName,
      email,
      password,
      mobileNumber,
      rollNumber,
      college,
      branch,
      year
    } = req.body;

    const normalizedEmail = email.toLowerCase().trim();

    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'A student account is already registered with this email address',
      });
    }

    const hashedPassword = await HashService.hashPassword(password);

    const user = await User.create({
      fullName,
      email: normalizedEmail,
      password: hashedPassword,
      mobileNumber,
      rollNumber,
      college,
      branch,
      year
    });

    const token = JwtService.generateToken(user._id);

    AuthController._setTokenCookie(res, token);

    const userResponse = user.toJSON();
    delete userResponse.password;

    res.status(201).json({
      success: true,
      message: 'Student registered successfully',
      user: userResponse,
    });
  });

  /**
   * Logins an existing student.
   * POST /api/auth/login
   */
  static login = asyncHandler(async (req, res) => {
    const { email, password } = req.body;

    const normalizedEmail = email.toLowerCase().trim();

    const user = await User.findOne({ email: normalizedEmail }).select('+password');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password credentials',
      });
    }

    const isMatch = await HashService.comparePassword(password, user.password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password credentials',
      });
    }

    const token = JwtService.generateToken(user._id);

    AuthController._setTokenCookie(res, token);

    const userResponse = user.toJSON();
    delete userResponse.password;

    res.status(200).json({
      success: true,
      message: 'Login successful',
      user: userResponse,
    });
  });

  /**
   * Logs out user and destroys cookies.
   * POST /api/auth/logout
   */
  static logout = asyncHandler(async (req, res) => {
    // Clear HttpOnly token cookie
    const isProduction = process.env.NODE_ENV === 'production';
    res.cookie('token', '', {
      httpOnly: true,
      secure: isProduction,
      sameSite: 'lax',
      expires: new Date(0), // Expire instantly
      path: '/',
    });

    res.status(200).json({
      success: true,
      message: 'Logged out successfully',
    });
  });

  /**
   * Request password reset token.
   * POST /api/auth/forgot-password
   */
  static forgotPassword = asyncHandler(async (req, res) => {
    const { email } = req.body;

    if (!process.env.SMTP_URL || !process.env.MAIL_FROM) {
      return res.status(503).json({ success: false, message: 'Email recovery is not configured. Contact campus support.' });
    }
    const result = { success: true, message: 'If this email is registered, check your inbox for a reset link.' };
    const user = await User.findOne({ email });
    if (!user) return res.json(result);

    // Generate plain-text reset token
    const resetToken = crypto.randomBytes(20).toString('hex');

    // Hash token to store in DB (prevents database read compromises)
    const hashedToken = crypto.createHash('sha256').update(resetToken).digest('hex');

    // Store in User document with 30 minutes expiration
    user.resetPasswordToken = hashedToken;
    user.resetPasswordExpire = Date.now() + 30 * 60 * 1000;

    await user.save();

    const origin = (process.env.CLIENT_URLS || process.env.CLIENT_URL || 'http://localhost:5173').split(',')[0].trim();
    const link = new URL('/reset-password/' + resetToken, origin);
    await nodemailer.createTransport(process.env.SMTP_URL).sendMail({
      from: process.env.MAIL_FROM,
      to: user.email,
      subject: 'Reset your Campus Mart password',
      text: 'This link expires in 30 minutes: ' + link.href,
    });
    res.json(result);
  });

  /**
   * Reset password using token.
   * POST /api/auth/reset-password/:token
   */
  static resetPassword = asyncHandler(async (req, res) => {
    const { token } = req.params;
    const { password } = req.body;

    // Hash token from path parameter to compare against database value
    const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

    // Look up active token and make sure it has not expired yet
    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpire: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired password reset token',
      });
    }

    // Set new password (hashed) and reset token flags
    user.password = await HashService.hashPassword(password);
    user.resetPasswordToken = null;
    user.resetPasswordExpire = null;

    await user.save();

    res.status(200).json({
      success: true,
      message: 'Password reset completed successfully. You can now login with your new password.',
    });
  });

  /**
   * Change password for logged-in users.
   * PUT /api/auth/change-password
   */
  static changePassword = asyncHandler(async (req, res) => {
    const { currentPassword, newPassword } = req.body;

    // Retrieve active user including password
    const user = await User.findById(req.user.id).select('+password');

    // Verify current password match
    const isMatch = await HashService.comparePassword(currentPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: 'Current password entered is incorrect',
      });
    }

    // Hash and store the new password
    user.password = await HashService.hashPassword(newPassword);
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Password changed successfully',
    });
  });

  /**
   * Retrieves profile data of active logged-in user.
   * GET /api/auth/me
   */
  static getMe = asyncHandler(async (req, res) => {
    // req.user has already been set by the protect authMiddleware
    res.status(200).json({
      success: true,
      user: req.user,
    });
  });
}

export default AuthController;
