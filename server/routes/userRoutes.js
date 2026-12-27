import { Router } from 'express';
import protect from '../middleware/authMiddleware.js';
import User from '../models/User.js';
import asyncHandler from '../utils/asyncHandler.js';

const router = Router();

router.get('/profile/:id', protect, asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id)
    .select('fullName college branch year profilePicture averageRating totalReviews');
  if (!user) return res.status(404).json({ success: false, message: 'Student not found' });
  res.json({ success: true, profile: { user } });
}));

router.put('/profile', protect, asyncHandler(async (req, res) => {
  for (const field of ['fullName', 'mobileNumber', 'rollNumber', 'college', 'branch', 'year']) {
    if (field in req.body) req.user[field] = req.body[field];
  }
  await req.user.save();
  res.json({ success: true, user: req.user });
}));

export default router;
