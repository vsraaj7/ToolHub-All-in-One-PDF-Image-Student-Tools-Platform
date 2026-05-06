import { prisma } from '../prisma/client.js';
import { createOrder, verifyPayment, createSubscription, verifyWebhookSignature, getPlanAmount } from '../utils/razorpay.js';
import { sendPaymentConfirmationEmail, sendCancellationEmail } from '../utils/emailService.js';
import jwt from 'jsonwebtoken';

/**
 * Create payment order
 * POST /api/payment/create-order
 * Body: { planType: 'MONTHLY' | 'YEARLY' }
 */
export const createPaymentOrder = async (req, res, next) => {
  try {
    const { planType } = req.body;

    if (!['MONTHLY', 'YEARLY'].includes(planType)) {
      return res.status(400).json({
        error: true,
        message: 'Invalid plan. Use MONTHLY or YEARLY'
      });
    }

    // Check if user already has active subscription
    const existingSubscription = await prisma.subscription.findFirst({
      where: {
        userId: req.user.id,
        status: 'ACTIVE'
      }
    });

    if (existingSubscription) {
      return res.status(400).json({
        error: true,
        message: 'You already have an active subscription. Cancel it first to subscribe again.'
      });
    }

    const amount = getPlanAmount(planType);
    const order = await createOrder(amount, req.user.id, planType);

    res.json({
      success: true,
      data: {
        orderId: order.id,
        amount: order.amount,
        currency: order.currency,
        key: process.env.RAZORPAY_KEY_ID,
        plan: planType
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Verify payment and activate subscription
 * POST /api/payment/verify
 */
export const verifyAndActivate = async (req, res, next) => {
  try {
    const { orderId, paymentId, signature, planType } = req.body;

    if (!orderId || !paymentId || !signature || !planType) {
      return res.status(400).json({
        error: true,
        message: 'Missing required fields: orderId, paymentId, signature, planType'
      });
    }

    // Verify signature
    const isValid = verifyPayment(orderId, paymentId, signature);

    if (!isValid) {
      // Update payment status to FAILED
      await prisma.payment.updateMany({
        where: { razorpayOrderId: orderId },
        data: { status: 'FAILED' }
      });

      return res.status(400).json({
        error: true,
        message: 'Payment verification failed. Invalid signature.'
      });
    }

    // Get payment record
    const payment = await prisma.payment.findUnique({
      where: { razorpayOrderId: orderId }
    });

    if (!payment) {
      return res.status(404).json({
        error: true,
        message: 'Order not found'
      });
    }

    // Update payment status
    await prisma.payment.update({
      where: { id: payment.id },
      data: {
        razorpayPaymentId: paymentId,
        status: 'COMPLETED'
      }
    });

    // Get Razorpay subscription details
    const Razorpay = (await import('razorpay')).default;
    const razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_SECRET,
    });

    // For simple one-time payments without subscriptions
    // Get user and update plan
    const user = await prisma.user.findUnique({
      where: { id: payment.userId }
    });

    if (!user) {
      return res.status(404).json({
        error: true,
        message: 'User not found'
      });
    }

    // For Razorpay Subscriptions API integration:
    // We would create a subscription and store subscription ID
    // For now, we'll handle it as one-time payment for the plan period

    // Calculate period end based on plan type
    const now = new Date();
    const periodEnd = planType === 'MONTHLY'
      ? new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000)
      : new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000);

    // Create or update subscription record
    const subscription = await prisma.subscription.upsert({
      where: { userId: user.id },
      update: {
        plan: planType,
        status: 'ACTIVE',
        currentPeriodStart: now,
        currentPeriodEnd: periodEnd,
        cancelledAt: null
      },
      create: {
        userId: user.id,
        plan: planType,
        status: 'ACTIVE',
        currentPeriodStart: now,
        currentPeriodEnd: periodEnd
      }
    });

    // Update user plan to PREMIUM
    await prisma.user.update({
      where: { id: user.id },
      data: { plan: 'PREMIUM' }
    });

    // Send confirmation email
    sendPaymentConfirmationEmail(user, payment, planType).catch(console.error);

    // Generate new JWT token with premium status
    const newToken = jwt.sign(
      { userId: user.id, exp: Math.floor(Date.now() / 1000) + (7 * 24 * 60 * 60) },
      process.env.JWT_SECRET
    );

    res.json({
      success: true,
      message: 'Payment verified and subscription activated!',
      data: {
        subscription: {
          plan: subscription.plan,
          status: subscription.status,
          currentPeriodEnd: subscription.currentPeriodEnd,
          userPlan: 'PREMIUM'
        },
        token: newToken // Send new token so client can update auth state
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get user's payment history
 * GET /api/payment/history
 */
export const getPaymentHistory = async (req, res, next) => {
  try {
    const payments = await prisma.payment.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        amount: true,
        plan: true,
        status: true,
        createdAt: true,
        razorpayPaymentId: true
      }
    });

    res.json({
      success: true,
      data: { payments }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get current subscription status
 * GET /api/payment/subscription
 */
export const getSubscription = async (req, res, next) => {
  try {
    const subscription = await prisma.subscription.findUnique({
      where: { userId: req.user.id }
    });

    res.json({
      success: true,
      data: { subscription }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Cancel subscription (will remain active until period end)
 * POST /api/payment/cancel
 */
export const cancelSubscription = async (req, res, next) => {
  try {
    const subscription = await prisma.subscription.findFirst({
      where: {
        userId: req.user.id,
        status: 'ACTIVE'
      }
    });

    if (!subscription) {
      return res.status(404).json({
        error: true,
        message: 'No active subscription found'
      });
    }

    // Mark subscription as cancelled but keep it ACTIVE until period end
    const updated = await prisma.subscription.update({
      where: { id: subscription.id },
      data: {
        status: 'CANCELLED',
        cancelledAt: new Date()
      }
    });

    // Send cancellation email
    const user = await prisma.user.findUnique({
      where: { id: req.user.id }
    });
    sendCancellationEmail(user, subscription).catch(console.error);

    // Keep user as PREMIUM until period end - expiry checker will handle downgrade

    res.json({
      success: true,
      message: 'Subscription cancelled. You will retain premium benefits until the end of your billing period.',
      data: {
        subscription: updated
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Razorpay webhook handler
 * POST /api/payment/webhook
 * Raw body required for signature verification
 */
export const handleWebhook = async (req, res, next) => {
  try {
    const signature = req.headers['x-razorpay-signature'];

    if (!signature) {
      return res.status(400).json({
        error: true,
        message: 'Missing signature header'
      });
    }

    // express.raw() gives us the raw body as a Buffer
    const rawBody = Buffer.isBuffer(req.body) ? req.body.toString('utf8') : JSON.stringify(req.body);
    let event;
    try {
      event = JSON.parse(rawBody);
    } catch (e) {
      return res.status(400).json({
        error: true,
        message: 'Invalid webhook payload'
      });
    }

    const isValid = verifyWebhookSignature(rawBody, signature);

    if (!isValid) {
      return res.status(400).json({
        error: true,
        message: 'Invalid webhook signature'
      });
    }

    // Handle different event types with idempotency
    switch (event.event) {
      case 'subscription.charged':
        await handleSubscriptionCharged(event.payload);
        break;
      case 'subscription.cancelled':
        await handleSubscriptionCancelled(event.payload);
        break;
      case 'subscription.paused':
        await handleSubscriptionPaused(event.payload);
        break;
      case 'payment.captured':
        await handlePaymentCaptured(event.payload);
        break;
      case 'payment.failed':
        await handlePaymentFailed(event.payload);
        break;
      default:
        console.log(`Unhandled webhook event: ${event.event}`);
    }

    res.json({ status: 'ok' });
  } catch (error) {
    console.error('Webhook error:', error);
    next(error);
  }
};

// Webhook event handlers
const handleSubscriptionCharged = async (payload) => {
  const subscriptionEntity = payload.payload.subscription.entity;
  const paymentEntity = payload.payload.payment.entity;
  const customerId = subscriptionEntity.customer_id;

  // Find user by Razorpay customer ID or payment ID
  const payment = await prisma.payment.findFirst({
    where: { razorpayPaymentId: paymentEntity.id }
  });

  if (!payment) {
    console.error('Payment not found for webhook');
    return;
  }

  // Update subscription
  await prisma.subscription.updateMany({
    where: { userId: payment.userId },
    data: {
      status: 'ACTIVE',
      currentPeriodStart: new Date(subscriptionEntity.start_at * 1000),
      currentPeriodEnd: new Date(subscriptionEntity.end_at * 1000)
    }
  });

  // Update user plan
  await prisma.user.update({
    where: { id: payment.userId },
    data: { plan: 'PREMIUM' }
  });

  console.log(`Subscription charged for user ${payment.userId}`);
};

const handleSubscriptionCancelled = async (payload) => {
  const subscriptionEntity = payload.payload.subscription.entity;

  // Find subscription by Razorpay ID
  const subscription = await prisma.subscription.findFirst({
    where: { razorpaySubscriptionId: subscriptionEntity.id }
  });

  if (subscription) {
    await prisma.subscription.update({
      where: { id: subscription.id },
      data: {
        status: 'CANCELLED',
        cancelledAt: new Date()
      }
    });

    // Downgrade user at period end (handled separately) or immediately
    // For simplicity, we downgrade after period end is handled by cron

    console.log(`Subscription cancelled for user ${subscription.userId}`);
  }
};

const handleSubscriptionPaused = async (payload) => {
  const subscriptionEntity = payload.payload.subscription.entity;

  const subscription = await prisma.subscription.findFirst({
    where: { razorpaySubscriptionId: subscriptionEntity.id }
  });

  if (subscription) {
    await prisma.subscription.update({
      where: { id: subscription.id },
      data: { status: 'PAUSED' }
    });
  }
};

const handlePaymentCaptured = async (payload) => {
  const paymentEntity = payload.payload.payment.entity;

  await prisma.payment.updateMany({
    where: { razorpayPaymentId: paymentEntity.id },
    data: { status: 'COMPLETED' }
  });
};

const handlePaymentFailed = async (payload) => {
  const paymentEntity = payload.payload.payment.entity;

  await prisma.payment.updateMany({
    where: { razorpayPaymentId: paymentEntity.id },
    data: { status: 'FAILED' }
  });
};

export default {
  createPaymentOrder,
  verifyAndActivate,
  getPaymentHistory,
  getSubscription,
  cancelSubscription,
  handleWebhook
};
