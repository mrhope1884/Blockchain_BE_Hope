import { PrismaClient } from '@prisma/client';
import { StatsResponseDTO } from '../dto/stats.dto.js';

const prisma = new PrismaClient();

export const getDashboardStats = async () => {
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  const [
    totalProducts,
    totalAuthentic,
    totalFake,
    totalUsers,
    todayVerifications
  ] = await Promise.all([
    prisma.product.count(),
    prisma.verification.count({ where: { isAuthentic: true } }),
    prisma.verification.count({ where: { isAuthentic: false } }),
    prisma.user.count(),
    prisma.verification.count({ where: { verifiedAt: { gte: todayStart } } })
  ]);

  const authenticityRate =
    totalAuthentic + totalFake > 0
      ? ((totalAuthentic / (totalAuthentic + totalFake)) * 100).toFixed(1)
      : 100;

  const recentVerificationsRaw = await prisma.verification.findMany({
    take: 10,
    orderBy: { verifiedAt: 'desc' },
    include: { product: { select: { name: true, batchNumber: true } } }
  });

  const recentVerifications = recentVerificationsRaw.map(v => ({
    id: v.id,
    productName: v.product?.name || '⚠️ QR không hợp lệ',
    batchNumber: v.product?.batchNumber || 'N/A',
    location: v.location || 'Unknown',
    deviceInfo: v.deviceInfo,
    verifiedAt: v.verifiedAt,
    isAuthentic: v.isAuthentic
  }));

  const dto = new StatsResponseDTO({
    totalProducts,
    totalVerifications: totalAuthentic + totalFake,
    totalAuthentic,
    totalFake,
    totalUsers,
    authenticityRate: `${authenticityRate}%`,
    todayVerifications,
    recentVerifications
  });

  return dto;
};
