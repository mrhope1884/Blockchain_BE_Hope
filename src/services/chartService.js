import { PrismaClient } from '@prisma/client';
import { ChartDTO } from '../dto/chart.dto.js';

const prisma = new PrismaClient();

export const getChartData = async () => {
  const days = 7;
  const result = [];

  for (let i = days - 1; i >= 0; i--) {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() - i);

    const nextDate = new Date(date);
    nextDate.setDate(nextDate.getDate() + 1);

    const [total, authentic, fake] = await Promise.all([
      prisma.verification.count({
        where: { verifiedAt: { gte: date, lt: nextDate } }
      }),
      prisma.verification.count({
        where: { verifiedAt: { gte: date, lt: nextDate }, isAuthentic: true }
      }),
      prisma.verification.count({
        where: { verifiedAt: { gte: date, lt: nextDate }, isAuthentic: false }
      })
    ]);

    result.push({
      day: date.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' }),
      date: date.toISOString(),
      total,
      authentic,
      fake
    });
  }

  return new ChartDTO(result);
};
