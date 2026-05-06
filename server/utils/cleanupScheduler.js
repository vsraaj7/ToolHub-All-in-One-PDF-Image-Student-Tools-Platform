import cron from 'node-cron';
import { prisma } from '../prisma/client.js';
import { deleteFromCloudinary } from './cloudinary.js';

/**
 * Schedule downgrade of expired subscriptions
 * Runs every 5 minutes to catch expired subs
 */
export const subscriptionExpiryChecker = () => {
  cron.schedule('*/5 * * * *', async () => {
    try {
      const now = new Date();

      const result = await prisma.subscription.updateMany({
        where: {
          OR: [
            // ACTIVE subscriptions that expired
            { status: 'ACTIVE', currentPeriodEnd: { lt: now } },
            // CANCELLED subscriptions whose periodEnd has passed
            { status: 'CANCELLED', currentPeriodEnd: { lt: now } }
          ]
        },
        data: {
          status: 'EXPIRED'
        }
      });

      if (result.count > 0) {
        // Downgrade the affected users
        const expiredSubscriptions = await prisma.subscription.findMany({
          where: {
            status: 'EXPIRED',
            cancelledAt: null // Only newly expired ones
          },
          select: { userId: true }
        });

        for (const sub of expiredSubscriptions) {
          await prisma.user.update({
            where: { id: sub.userId },
            data: { plan: 'FREE' }
          });
          // Mark as processed so we don't re-downgrade
          await prisma.subscription.update({
            where: { id: sub.id },
            data: { cancelledAt: new Date() }
          });
        }
        console.log(`📉 Downgraded ${result.count} expired subscriptions`);
      }
    } catch (error) {
      console.error('Subscription expiry checker error:', error);
    }
  });

  console.log('⏳ Subscription expiry checker started - runs every 5 minutes');
};

/**
 * Schedule cleanup of old files (free users only)
 * Runs every hour
 */
export const cleanupScheduler = (prismaClient) => {
  // Run every hour at minute 0
  cron.schedule('0 * * * *', async () => {
    console.log('🧹 Running cleanup scheduler...');

    try {
      // Find files older than 1 hour from FREE users
      const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);

      const oldFiles = await prismaClient.file.findMany({
        where: {
          createdAt: { lt: oneHourAgo },
          user: {
            plan: 'FREE'
          }
        },
        include: {
          user: {
            select: {
              plan: true
            }
          }
        }
      });

      // Also find guest files (userId is null) older than 1 hour
      const guestFiles = await prismaClient.file.findMany({
        where: {
          createdAt: { lt: oneHourAgo },
          userId: null
        }
      });

      const allFiles = [...oldFiles, ...guestFiles];

      console.log(`Found ${allFiles.length} files to clean up`);

      for (const file of allFiles) {
        try {
          // Extract public ID from Cloudinary URL
          // URL format: https://res.cloudinary.com/cloud_name/image/upload/v1234567890/folder/filename.ext
          const urlParts = file.fileUrl.split('/');
          const publicId = `${urlParts[urlParts.length - 2]}/${urlParts[urlParts.length - 1].split('.')[0]}`;

          // Delete from Cloudinary
          const deleted = await deleteFromCloudinary(publicId);

          if (deleted) {
            // Delete from database
            await prismaClient.file.delete({
              where: { id: file.id }
            });
            console.log(`✅ Deleted file: ${file.fileName}`);
          }
        } catch (error) {
          console.error(`Failed to delete file ${file.fileName}:`, error.message);
        }
      }

      console.log('✅ Cleanup completed');
    } catch (error) {
      console.error('Cleanup scheduler error:', error);
    }
  });

  console.log('⏰ Cleanup scheduler started - runs every hour');
};

/**
 * Manual cleanup function (can be called from admin endpoints)
 */
export const manualCleanup = async (prismaClient) => {
  try {
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);

    const oldFiles = await prismaClient.file.findMany({
      where: {
        createdAt: { lt: oneHourAgo },
        user: {
          plan: 'FREE'
        }
      }
    });

    // Also find guest files (userId is null) older than 1 hour
    const guestFiles = await prismaClient.file.findMany({
      where: {
        createdAt: { lt: oneHourAgo },
        userId: null
      }
    });

    const allFiles = [...oldFiles, ...guestFiles];

    let deletedCount = 0;
    let failedCount = 0;

    for (const file of allFiles) {
      try {
        const urlParts = file.fileUrl.split('/');
        const publicId = `${urlParts[urlParts.length - 2]}/${urlParts[urlParts.length - 1].split('.')[0]}`;

        const deleted = await deleteFromCloudinary(publicId);

        if (deleted) {
          await prismaClient.file.delete({
            where: { id: file.id }
          });
          deletedCount++;
        } else {
          failedCount++;
        }
      } catch (error) {
        failedCount++;
        console.error(`Failed to delete file ${file.fileName}:`, error.message);
      }
    }

    return {
      success: true,
      deleted: deletedCount,
      failed: failedCount,
      total: oldFiles.length
    };
  } catch (error) {
    throw error;
  }
};
