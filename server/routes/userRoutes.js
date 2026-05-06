import express from 'express';
import { prisma } from '../prisma/client.js';
import { authenticate } from '../middleware/authMiddleware.js';

const router = express.Router();

// Get user's file history
router.get('/files', authenticate, async (req, res, next) => {
  try {
    const { page = 1, limit = 20, tool } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const where = {
      userId: req.user.id
    };

    if (tool) {
      where.toolUsed = tool;
    }

    const [files, total] = await Promise.all([
      prisma.file.findMany({
        where,
        skip,
        take: parseInt(limit),
        orderBy: { createdAt: 'desc' }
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
});

// Get usage statistics for current user
router.get('/usage', authenticate, async (req, res, next) => {
  try {
    const { days = 30 } = req.query;
    const startDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

    // Get daily usage
    const usage = await prisma.$queryRaw`
      SELECT
        DATE(createdAt) as date,
        toolUsed,
        COUNT(*) as count
      FROM "File"
      WHERE "userId" = ${req.user.id}
        AND createdAt >= ${startDate}
      GROUP BY DATE(createdAt), toolUsed
      ORDER BY date DESC, toolUsed
    `;

    // Get total usage by tool
    const toolSummary = await prisma.file.groupBy({
      by: ['toolUsed'],
      where: {
        userId: req.user.id,
        createdAt: { gte: startDate }
      },
      _count: { id: true }
    });

    res.json({
      success: true,
      data: {
        usage,
        toolSummary
      }
    });
  } catch (error) {
    next(error);
  }
});

export default router;
