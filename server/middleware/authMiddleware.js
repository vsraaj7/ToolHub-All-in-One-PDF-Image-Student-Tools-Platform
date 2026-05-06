import jwt from 'jsonwebtoken';
import { prisma } from '../prisma/client.js';

export const authenticate = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');

    if (!token) {
      return res.status(401).json({
        error: true,
        message: 'Access denied. No token provided.'
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: {
        id: true,
        name: true,
        email: true,
        plan: true,
        isAdmin: true,
        createdAt: true
      }
    });

    if (!user) {
      return res.status(401).json({
        error: true,
        message: 'User not found.'
      });
    }

    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        error: true,
        message: 'Invalid token.'
      });
    }
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        error: true,
        message: 'Token expired.'
      });
    }
    next(error);
  }
};

export const requirePremium = async (req, res, next) => {
  try {
    if (req.user.plan !== 'PREMIUM') {
      return res.status(403).json({
        error: true,
        message: 'Premium subscription required. Please upgrade your plan.'
      });
    }
    next();
  } catch (error) {
    next(error);
  }
};

export const requireAdmin = async (req, res, next) => {
  try {
    if (!req.user.isAdmin) {
      return res.status(403).json({
        error: true,
        message: 'Admin access required.'
      });
    }
    next();
  } catch (error) {
    next(error);
  }
};

export const optionalAuth = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');

    if (token) {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await prisma.user.findUnique({
        where: { id: decoded.userId },
        select: {
          id: true,
          name: true,
          email: true,
          plan: true,
          isAdmin: true
        }
      });
      req.user = user || null;
    } else {
      req.user = null;
    }

    next();
  } catch (error) {
    // If token is invalid, just proceed as guest
    req.user = null;
    next();
  }
};
