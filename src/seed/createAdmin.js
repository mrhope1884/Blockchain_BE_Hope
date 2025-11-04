// src/seed/createAdmin.js
import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function createDefaultAdmin() {
  try {
    // Kiểm tra xem đã có admin chưa
    const adminExists = await prisma.user.findFirst({
      where: { role: 'ADMIN' }
    });

    if (!adminExists) {
      const hashedPassword = await bcrypt.hash('admin123', 10);
      
      const admin = await prisma.user.create({
        data: {
          email: 'admin@example.com',
          password: hashedPassword,
          fullName: 'Administrator',
          role: 'ADMIN'
        }
      });

      console.log('👤 Default admin created:');
      console.log('   Email: admin@example.com');
      console.log('   Password: admin123');
      console.log('   ⚠️  PLEASE CHANGE PASSWORD AFTER FIRST LOGIN!');
    } else {
      console.log('✓ Admin account already exists');
    }
  } catch (error) {
    console.error('Create admin error:', error);
  }
}
