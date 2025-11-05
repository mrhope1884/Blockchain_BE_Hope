import { getDashboardStats } from '../services/statsService.js';

export const getStats = async (req, res) => {
  try {
    const stats = await getDashboardStats();
    console.log('📊 Dashboard stats:', stats);
    res.json(stats);
  } catch (error) {
    console.error('Lỗi statsController:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
};
