import { prisma } from '../prisma/client.js';
import { manualCleanup } from '../utils/cleanupScheduler.js';

/**
 * Get admin dashboard statistics
 * GET /api/admin/stats
 */
export const getDashboardStats = async (req, res, next) => {
  try {
    const [totalUsers, totalFiles, totalResumes, totalPayments, activeSubscriptions] = await Promise.all([
      prisma.user.count(),
      prisma.file.count(),
      prisma.resume.count(),
      prisma.payment.count(),
      prisma.subscription.count({
        where: { status: 'ACTIVE' }
      })
    ]);

    // Calculate total revenue
    const revenueResult = await prisma.payment.aggregate({
      where: { status: 'COMPLETED' },
      _sum: { amount: true }
    });

    const totalRevenue = revenueResult._sum.amount || 0;

    // Get recent 7 days stats
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const recentUsers = await prisma.user.count({
      where: { createdAt: { gte: sevenDaysAgo } }
    });

    res.json({
      success: true,
      data: {
        totalUsers,
        totalFiles,
        totalResumes,
        totalPayments,
        activeSubscriptions,
        totalRevenue,
        recentUsers
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get all users with pagination
 * GET /api/admin/users?page=1&limit=20&search=xxx&plan=FREE
 */
export const getUsers = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, search, plan } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const where = {};
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } }
      ];
    }
    if (plan) {
      where.plan = plan;
    }

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        skip,
        take: parseInt(limit),
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          name: true,
          email: true,
          plan: true,
          isAdmin: true,
          createdAt: true,
          _count: {
            select: {
              files: true,
              resumes: true,
              payments: true
            }
          }
        }
      }),
      prisma.user.count({ where })
    ]);

    res.json({
      success: true,
      data: {
        users,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / parseInt(limit))
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update user (change plan, admin status, or delete)
 * PUT /api/admin/users/:id
 * Body: { action: 'change-plan'|'toggle-admin'|'delete', value: newValue }
 */
export const updateUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { action, value } = req.body;

    const user = await prisma.user.findUnique({
      where: { id }
    });

    if (!user) {
      return res.status(404).json({
        error: true,
        message: 'User not found'
      });
    };

    switch (action) {
      case 'change-plan':
        if (!['FREE', 'PREMIUM'].includes(value)) {
          return res.status(400).json({
            error: true,
            message: 'Invalid plan. Use FREE or PREMIUM'
          });
        }
        await prisma.user.update({
          where: { id },
          data: { plan: value }
        });
        break;

      case 'toggle-admin':
        await prisma.user.update({
          where: { id },
          data: { isAdmin: value }
        });
        break;

      case 'delete':
        // Delete user and all related data
        await prisma.user.delete({
          where: { id }
        });
        return res.json({
          success: true,
          message: 'User deleted successfully'
        });

      default:
        return res.status(400).json({
          error: true,
          message: 'Invalid action'
        });
    }

    const updatedUser = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        email: true,
        plan: true,
        isAdmin: true,
        createdAt: true
      }
    });

    res.json({
      success: true,
      message: 'User updated successfully',
      data: { user: updatedUser }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get all files with filters
 * GET /api/admin/files?page=1&limit=50&tool=,user=
 */
export const getFiles = async (req, res, next) => {
  try {
    const { page = 1, limit = 50, tool, user } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const where = {};
    if (tool) where.toolUsed = tool;
    if (user) {
      where.user = {
        id: user
      };
    }

    const [files, total] = await Promise.all([
      prisma.file.findMany({
        where,
        skip,
        take: parseInt(limit),
        orderBy: { createdAt: 'desc' },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true
            }
          }
        }
      }),
      prisma.file.count({ where })
    ]);

    res.json({
      success: true,
      data: {
        files,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / parseInt(limit))
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete file (from DB and Cloudinary)
 * DELETE /api/admin/files/:id
 */
export const deleteFile = async (req, res, next) => {
  try {
    const { id } = req.params;

    const file = await prisma.file.findUnique({
      where: { id },
      include: { user: true }
    });

    if (!file) {
      return res.status(404).json({
        error: true,
        message: 'File not found'
      });
    }

    // Extract public ID from Cloudinary URL
    let publicId = null;
    try {
      const urlParts = file.fileUrl.split('/');
      const filename = urlParts[urlParts.length - 1].split('.')[0];
      const folder = urlParts[urlParts.length - 2];
      publicId = `${folder}/${filename}`;
    } catch (e) {
      console.error('Could not parse Cloudinary URL:', file.fileUrl);
    }

    // Delete from Cloudinary if we could parse the public ID
    if (publicId) {
      const { deleteFromCloudinary } = await import('../utils/cloudinary.js');
      await deleteFromCloudinary(publicId);
    }

    // Delete from database
    await prisma.file.delete({
      where: { id }
    });

    // Log admin action
    await prisma.adminLog.create({
      data: {
        adminId: req.user.id,
        action: 'DELETE_FILE',
        details: {
          fileId: id,
          fileName: file.fileName,
          userId: file.userId
        },
        ipAddress: req.ip || req.connection.remoteAddress
      }
    });

    res.json({
      success: true,
      message: 'File deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get all payments with filters
 * GET /api/admin/payments?page=1&limit=50&status=,plan=
 */
export const getPayments = async (req, res, next) => {
  try {
    const { page = 1, limit = 50, status, plan } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const where = {};
    if (status) where.status = status;
    if (plan) where.plan = plan;

    const [payments, total] = await Promise.all([
      prisma.payment.findMany({
        where,
        skip,
        take: parseInt(limit),
        orderBy: { createdAt: 'desc' },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true
            }
          }
        }
      }),
      prisma.payment.count({ where })
    ]);

    // Calculate total revenue for filtered results
    const revenueResult = await prisma.payment.aggregate({
      where: { ...where, status: 'COMPLETED' },
      _sum: { amount: true }
    });

    res.json({
      success: true,
      data: {
        payments,
        totalRevenue: revenueResult._sum.amount || 0,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / parseInt(limit))
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get analytics data
 * GET /api/admin/analytics?period=7d|30d|90d
 */
export const getAnalytics = async (req, res, next) => {
  try {
    const { period = '30d' } = req.query;
    const days = period === '7d' ? 7 : period === '30d' ? 30 : 90;

    const startDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

    // Daily files processed
    const dailyFiles = await prisma.file.groupBy({
      by: ['createdAt'],
      where: {
        createdAt: { gte: startDate }
      },
      _count: { id: true },
      orderBy: { createdAt: 'asc' }
    });

    // Daily users registered
    const dailyUsers = await prisma.user.groupBy({
      by: ['createdAt'],
      where: {
        createdAt: { gte: startDate }
      },
      _count: { id: true },
      orderBy: { createdAt: 'asc' }
    });

    // Tool usage breakdown
    const toolUsage = await prisma.file.groupBy({
      by: ['toolUsed'],
      where: {
        createdAt: { gte: startDate }
      },
      _count: { id: true },
      orderBy: { _count: { id: 'desc' } }
    });

    // Revenue by day
    const dailyRevenue = await prisma.payment.groupBy({
      by: ['createdAt'],
      where: {
        createdAt: { gte: startDate },
        status: 'COMPLETED'
      },
      _sum: { amount: true },
      orderBy: { createdAt: 'asc' }
    });

    // Top users by file count
    const topUsers = await prisma.user.findMany({
      take: 10,
      orderBy: {
        files: {
          _count: 'desc'
        }
      },
      select: {
        id: true,
        name: true,
        email: true,
        plan: true,
        _count: {
          select: {
            files: true,
            resumes: true
          }
        }
      }
    });

    // Payment success rate
    const paymentStats = await prisma.payment.groupBy({
      by: ['status'],
      where: {
        createdAt: { gte: startDate }
      },
      _count: { id: true }
    });

    res.json({
      success: true,
      data: {
        period,
        dailyFiles,
        dailyUsers,
        toolUsage,
        dailyRevenue,
        topUsers,
        paymentStats
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get all tool usage statistics
 */
export const getToolStats = async (req, res, next) => {
  try {
    const stats = await prisma.file.groupBy({
      by: ['toolUsed'],
      _count: { id: true },
      orderBy: { _count: { id: 'desc' } }
    });

    res.json({
      success: true,
      data: { stats }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Trigger manual cleanup (admin only)
 * POST /api/admin/cleanup
 */
export const triggerCleanup = async (req, res, next) => {
  try {
    const result = await manualCleanup(prisma);

    res.json({
      success: true,
      message: 'Cleanup completed',
      data: result
    });
  } catch (error) {
    next(error);
  }
};

export default {
  getDashboardStats,
  getUsers,
  updateUser,
  getFiles,
  deleteFile,
  getPayments,
  getAnalytics,
  getToolStats,
  triggerCleanup
};
