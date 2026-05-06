import Razorpay from 'razorpay';
import crypto from 'crypto';
import { prisma } from '../prisma/client.js';

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_SECRET,
});

/**
 * Create a Razorpay order
 * @param {number} amount - Amount in paise (₹1 = 100 paise)
 * @param {string} userId - User ID
 * @param {string} planType - 'MONTHLY' or 'YEARLY'
 * @returns {Promise<object>} Order details
 */
export const createOrder = async (amount, userId, planType) => {
  try {
    const options = {
      amount,
      currency: 'INR',
      receipt: `receipt_${userId}_${Date.now()}`,
      notes: {
        userId,
        plan: planType
      }
    };

    const order = await razorpay.orders.create(options);

    // Create payment record in DB
    await prisma.payment.create({
      data: {
        userId,
        amount: amount / 100, // Convert paise to rupees
        razorpayOrderId: order.id,
        plan: planType,
        status: 'PENDING'
      }
    });

    return order;
  } catch (error) {
    console.error('Razorpay order creation error:', error);
    throw new Error(`Failed to create order: ${error.message}`);
  }
};

/**
 * Verify Razorpay payment signature
 * @param {string} orderId - Razorpay order ID
 * @param {string} paymentId - Razorpay payment ID
 * @param {string} signature - Signature from Razorpay
 * @returns {boolean} Verification result
 */
export const verifyPayment = (orderId, paymentId, signature) => {
  try {
    const body = orderId + '|' + paymentId;
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_SECRET)
      .update(body.toString())
      .digest('hex');

    return signature === expectedSignature;
  } catch (error) {
    console.error('Payment verification error:', error);
    return false;
  }
};

/**
 * Create a Razorpay subscription
 * @param {string} customerId - Razorpay customer ID
 * @param {string} planId - Razorpay plan ID
 * @returns {Promise<object>} Subscription details
 */
export const createSubscription = async (customerId, planId) => {
  try {
    const subscription = await razorpay.subscriptions.create({
      plan_id: planId,
      customer_notify: 1,
      total_count: 12, // For yearly, will be 1 for monthly
    });

    return subscription;
  } catch (error) {
    console.error('Razorpay subscription creation error:', error);
    throw new Error(`Failed to create subscription: ${error.message}`);
  }
};

/**
 * Verify webhook signature
 * @param {string} body - Raw request body
 * @param {string} signature - X-Razorpay-Signature header
 * @returns {boolean}
 */
export const verifyWebhookSignature = (body, signature) => {
  try {
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_SECRET)
      .update(body)
      .digest('hex');

    return crypto.timingSafeEqual(
      Buffer.from(signature),
      Buffer.from(expectedSignature)
    );
  } catch (error) {
    console.error('Webhook verification error:', error);
    return false;
  }
};

/**
 * Get plan amount based on plan type
 */
export const getPlanAmount = (planType) => {
  return planType === 'MONTHLY' ? 9900 : 49900; // in paise
};

/**
 * Get plan name for display
 */
export const getPlanName = (planType) => {
  return planType === 'MONTHLY' ? 'Monthly' : 'Yearly';
};

export default razorpay;
