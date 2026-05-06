import express from 'express';
import {
  register,
  login,
  getProfile,
  updateProfile,
  changePlan
} from '../controllers/authController.js';
import { authenticate } from '../middleware/authMiddleware.js';

const router = express.Router();

// Public routes
router.post('/register', register);
router.post('/login', login);

// Protected routes
router.get('/me', authenticate, getProfile);
router.put('/profile', authenticate, updateProfile);
router.put('/plan', authenticate, changePlan);

export default router;
