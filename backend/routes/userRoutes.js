
import express from 'express';

import {
  getProfile,
  updateProfile,
} from '../controllers/userController.js';

import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// View customer profile
router.get('/profile', protect, getProfile);

// Update customer profile
router.patch('/profile', protect, updateProfile);

export default router;
