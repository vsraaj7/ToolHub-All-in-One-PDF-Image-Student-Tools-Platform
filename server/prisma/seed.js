import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  // Get admin credentials from env
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@toolhub.com';
  const adminPassword = process.env.ADMIN_PASSWORD || 'admin123456';
  const adminName = process.env.ADMIN_NAME || 'ToolHub Admin';

  // Hash password
  const bcrypt = (await import('bcryptjs')).default;
  const hashedPassword = await bcrypt.hash(adminPassword, 12);

  // Check if admin exists
  const existingAdmin = await prisma.user.findUnique({
    where: { email: adminEmail }
  });

  if (existingAdmin) {
    // Update to admin if not already
    if (!existingAdmin.isAdmin) {
      await prisma.user.update({
        where: { email: adminEmail },
        data: { isAdmin: true, name: adminName }
      });
      console.log(`✅ Updated user ${adminEmail} to admin`);
    } else {
      console.log(`✅ Admin user ${adminEmail} already exists`);
    }
  } else {
    // Create admin user
    await prisma.user.create({
      data: {
        email: adminEmail,
        password: hashedPassword,
        name: adminName,
        plan: 'FREE',
        isAdmin: true
      }
    });
    console.log(`✅ Created admin user: ${adminEmail}`);
    console.log(`   Password: ${adminPassword}`);
  }

  console.log('✅ Seeding completed!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
