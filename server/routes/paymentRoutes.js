import express from 'express';
import {
  createPaymentOrder,
  verifyAndActivate,
  getPaymentHistory,
  getSubscription,
  cancelSubscription,
  handleWebhook
} from '../controllers/paymentController.js';
import { authenticate } from '../middleware/authMiddleware.js';

const router = express.Router();

// User payment routes - require authentication
router.post('/create-order', authenticate, createPaymentOrder);
router.post('/verify', authenticate, verifyAndActivate);
router.get('/history', authenticate, getPaymentHistory);
router.get('/subscription', authenticate, getSubscription);
router.post('/cancel', authenticate, cancelSubscription);

// Webhook - no auth, but signature verified
router.post('/webhook', express.raw({ type: 'application/json' }), handleWebhook);

export default router;
