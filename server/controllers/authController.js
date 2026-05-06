import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { prisma } from '../prisma/client.js';
import { sendWelcomeEmail } from '../utils/emailService.js';

// Generate JWT token
const generateToken = (userId) => {
  return jwt.sign(
    { userId, exp: Math.floor(Date.now() / 1000) + (7 * 24 * 60 * 60) },
    process.env.JWT_SECRET
  );
};

/**
 * Register a new user
 * POST /api/auth/register
 */
export const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    // Validation
    if (!name || !email || !password) {
      return res.status(400).json({
        error: true,
        message: 'Please provide name, email, and password'
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        error: true,
        message: 'Password must be at least 8 characters'
      });
    }

    // Check if user exists
    const existingUser = await prisma.user.findUnique({
      where: { email }
    });

    if (existingUser) {
      return res.status(409).json({
        error: true,
        message: 'User with this email already exists'
      });
    }

    // Hash password
    const salt = await bcrypt.genSalt(12);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create user
    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        plan: 'FREE'
      },
      select: {
        id: true,
        name: true,
        email: true,
        plan: true,
        isAdmin: true,
        createdAt: true
      }
    });

    // Generate token
    const token = generateToken(user.id);

    // Send welcome email (async, doesn't block response)
    sendWelcomeEmail(user).catch(console.error);

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: { user, token }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Login user
 * POST /api/auth/login
 */
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        error: true,
        message: 'Please provide email and password'
      });
    }

    // Find user
    const user = await prisma.user.findUnique({
      where: { email }
    });

    if (!user) {
      return res.status(401).json({
        error: true,
        message: 'Invalid credentials'
      });
    }

    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.password);

    if (!isValidPassword) {
      return res.status(401).json({
        error: true,
        message: 'Invalid credentials'
      });
    }

    // Generate token
    const token = generateToken(user.id);

    // Return user data (exclude password)
    const { password: _, ...userWithoutPassword } = user;

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        user: userWithoutPassword,
        token
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get current user profile
 * GET /api/auth/me
 */
export const getProfile = async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: {
        id: true,
        name: true,
        email: true,
        plan: true,
        isAdmin: true,
        createdAt: true
      }
    });

    // Get subscription info if premium
    let subscription = null;
    if (user.plan === 'PREMIUM') {
      subscription = await prisma.subscription.findUnique({
        where: { userId: user.id }
      });
    }

    // Get recent payments
    const recentPayments = await prisma.payment.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: 'desc' },
      take: 5,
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
      data: {
        user,
        subscription,
        recentPayments
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update user profile
 * PUT /api/auth/profile
 */
export const updateProfile = async (req, res, next) => {
  try {
    const { name, currentPassword, newPassword } = req.body;

    const updateData = {};
    if (name) updateData.name = name;

    // Handle password change
    if (newPassword) {
      if (!currentPassword) {
        return res.status(400).json({
          error: true,
          message: 'Current password is required to set a new password'
        });
      }

      // Verify current password
      const user = await prisma.user.findUnique({
        where: { id: req.user.id }
      });

      const isValid = await bcrypt.compare(currentPassword, user.password);
      if (!isValid) {
        return res.status(401).json({
          error: true,
          message: 'Current password is incorrect'
        });
      }

      // Hash new password
      const salt = await bcrypt.genSalt(12);
      updateData.password = await bcrypt.hash(newPassword, salt);
    }

    const updatedUser = await prisma.user.update({
      where: { id: req.user.id },
      data: updateData,
      select: {
        id: true,
        name: true,
        email: true,
        plan: true,
        createdAt: true
      }
    });

    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: { user: updatedUser }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Upgrade/downgrade user plan (admin only or premium user cancelling)
 * PUT /api/auth/plan
 */
export const changePlan = async (req, res, next) => {
  try {
    const { plan } = req.body;

    if (!plan || !['FREE', 'PREMIUM'].includes(plan)) {
      return res.status(400).json({
        error: true,
        message: 'Invalid plan. Use FREE or PREMIUM'
      });
    }

    // Only admins or the payment system can set plan to PREMIUM
    // Regular users can only downgrade to FREE (cancel)
    if (plan === 'PREMIUM' && !req.user.isAdmin) {
      return res.status(403).json({
        error: true,
        message: 'Only admins can upgrade to PREMIUM. Use the payment page to subscribe.'
      });
    }

    const user = await prisma.user.update({
      where: { id: req.user.id },
      data: { plan },
      select: {
        id: true,
        name: true,
        email: true,
        plan: true
      }
    });

    // If downgrading to free, cancel subscription
    if (plan === 'FREE' && req.user.plan === 'PREMIUM') {
      await prisma.subscription.updateMany({
        where: { userId: user.id, status: 'ACTIVE' },
        data: {
          status: 'CANCELLED',
          cancelledAt: new Date()
        }
      });
    }

    res.json({
      success: true,
      message: `Plan changed to ${plan}`,
      data: { user }
    });
  } catch (error) {
    next(error);
  }
};

export default {
  register,
  login,
  getProfile,
  updateProfile,
  changePlan
};
