import express from 'express';
import {
  createResume,
  getUserResumes,
  getResume,
  deleteResume
} from '../controllers/resumeController.js';
import { authenticate, requirePremium } from '../middleware/authMiddleware.js';

const router = express.Router();

// All resume operations require authentication
router.post('/', authenticate, createResume);
router.get('/', authenticate, getUserResumes);
router.get('/:id', authenticate, getResume);
router.delete('/:id', authenticate, deleteResume);

export default router;
