import { prisma } from '../prisma/client.js';

// Daily limits for free users per tool
const DAILY_LIMITS = {
  MERGE_PDF: 5,
  SPLIT_PDF: 5,
  COMPRESS_PDF: 5,
  JPG_TO_PDF: 5,
  PDF_TO_JPG: 5,
  COMPRESS_IMAGE: 5,
  RESIZE_IMAGE: 5,
  CONVERT_IMAGE: 5,
  REMOVE_BG: 2, // More restrictive due to API costs
  CGPA_CALCULATOR: 10,
  ATTENDANCE_CALCULATOR: 10,
  RESUME_BUILDER: 3
};

/**
 * Check if user has remaining daily usage for a tool
 * @param {string} userId - User ID (null for guests)
 * @param {string} toolType - Tool type from ToolType enum
 * @returns {Promise<{allowed: boolean, remaining: number}>}
 */
export const checkDailyLimit = async (userId, toolType) => {
  // Guests have a very limited free tier based on IP
  if (!userId) {
    const limit = 2; // 2 uses per day for guests
    return {
      allowed: true,
      remaining: limit,
      message: `Guest users limited to ${limit} uses per day. Please register for more.`
    };
  }

  const limit = DAILY_LIMITS[toolType] || 5;

  // Get today's usage
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const usage = await prisma.usage.findFirst({
    where: {
      userId,
      tool: toolType,
      date: {
        gte: today
      }
    }
  });

  const usedCount = usage?.count || 0;
  const remaining = Math.max(0, limit - usedCount);

  return {
    allowed: remaining > 0,
    remaining
  };
};

/**
 * Increment user's usage count for a tool
 * @param {string} userId - User ID
 * @param {string} toolType - Tool type
 */
export const incrementUsage = async (userId, toolType) => {
  if (!userId) return;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  await prisma.usage.upsert({
    where: {
      userId_tool_date: {
        userId,
        tool: toolType,
        date: today
      }
    },
    create: {
      userId,
      tool: toolType,
      date: today,
      count: 1
    },
    update: {
      count: { increment: 1 }
    }
  });
};

/**
 * Get user's current daily usage for all tools
 * @param {string} userId - User ID
 */
export const getUserDailyUsage = async (userId) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const usage = await prisma.usage.findMany({
    where: {
      userId,
      date: {
        gte: today
      }
    }
  });

  const usageMap = {};
  for (const record of usage) {
    usageMap[record.tool] = {
      used: record.count,
      limit: DAILY_LIMITS[record.tool] || 5,
      remaining: Math.max(0, (DAILY_LIMITS[record.tool] || 5) - record.count)
    };
  }

  return usageMap;
};

/**
 * Check if user has exceeded any daily limits
 */
export const checkAllLimits = async (userId) => {
  const usageMap = await getUserDailyUsage(userId);
  const exceeded = [];

  for (const [tool, data] of Object.entries(usageMap)) {
    if (data.remaining <= 0) {
      exceeded.push({
        tool,
        used: data.used,
        limit: data.limit
      });
    }
  }

  return {
    hasExceeded: exceeded.length > 0,
    exceeded,
    usageMap
  };
};

export default {
  checkDailyLimit,
  incrementUsage,
  getUserDailyUsage,
  checkAllLimits
};
