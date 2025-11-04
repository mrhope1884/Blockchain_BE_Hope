import express from 'express';
import { PrismaClient } from '@prisma/client';
import { authMiddleware, adminMiddleware } from '../middleware/auth.js';

const router = express.Router();
const prisma = new PrismaClient();

// GET /api/stats - Lấy thống kê (Admin only)
router.get('/', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const [totalProducts, totalVerifications, totalUsers] = await Promise.all([
      prisma.product.count(),
      prisma.verification.count(),
      prisma.user.count()
    ]);

    res.json({
      totalProducts,
      totalVerifications,
      totalUsers
    });
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({ 
      message: 'Lỗi server', 
      error: error.message 
    });
  }
});

export default router;
