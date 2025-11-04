import { PrismaClient } from '@prisma/client';
import { StatsResponse } from '../dto/stats.dto.js';

const prisma = new PrismaClient();

export const getDashboardStats = async () => {
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  const [
    totalProducts,
    totalVerifications,
    totalUsers,
    totalFake,
    todayVerifications
  ] = await Promise.all([
    prisma.product.count(),
    prisma.verification.count({ where: { isAuthentic: true } }),
    prisma.user.count(),
    prisma.verification.count({ where: { isAuthentic: false } }),
    prisma.verification.count({
      where: {
        verifiedAt: { gte: todayStart }
      }
    })
  ]);

  const authenticityRate = totalVerifications > 0
    ? ((totalVerifications / (totalVerifications + totalFake)) * 100).toFixed(1)
    : 100;

    const recentVerifications = await prisma.verification.findMany({
    take: 5,
    orderBy: { verifiedAt: 'desc' },
    include: {
      product: {
        select: {
          name: true,
          batchNumber: true
        }
      }
    }
  }).then(items => items.map(v => ({
    id: v.id,
    productName: v.product.name,
    batchNumber: v.product.batchNumber,
    location: v.location,
    deviceInfo: v.deviceInfo,
    verifiedAt: v.verifiedAt
  })));

  return new StatsResponse({
    totalProducts,
    totalVerifications,
    totalUsers,
    totalFake,
    authenticityRate: `${authenticityRate}%`,
    todayVerifications,
    recentVerifications
  });
};