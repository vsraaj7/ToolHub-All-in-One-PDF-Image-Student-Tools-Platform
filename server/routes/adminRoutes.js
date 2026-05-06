import express from 'express';
import {
  getDashboardStats,
  getUsers,
  updateUser,
  getFiles,
  deleteFile,
  getPayments,
  getAnalytics,
  getToolStats,
  triggerCleanup
} from '../controllers/adminController.js';
import { authenticate, requireAdmin } from '../middleware/authMiddleware.js';

const router = express.Router();

// All admin routes require authentication + admin privileges
router.use(authenticate, requireAdmin);

// Dashboard stats
router.get('/stats', getDashboardStats);

// User management
router.get('/users', getUsers);
router.put('/users/:id', updateUser);

// File management
router.get('/files', getFiles);
router.delete('/files/:id', deleteFile);

// Payment management
router.get('/payments', getPayments);

// Analytics
router.get('/analytics', getAnalytics);
router.get('/tool-stats', getToolStats);

// Maintenance
router.post('/cleanup', triggerCleanup);

export default router;
