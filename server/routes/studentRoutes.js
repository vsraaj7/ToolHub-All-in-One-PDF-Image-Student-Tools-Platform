import express from 'express';
import {
  calculateCGPA,
  calculateAttendance
} from '../controllers/studentController.js';
import { optionalAuth } from '../middleware/authMiddleware.js';

const router = express.Router();

// Student tools - optional auth (can be used without login)
router.post('/cgpa', optionalAuth, calculateCGPA);
router.post('/attendance', optionalAuth, calculateAttendance);

export default router;
