import { getChartData } from '../services/chartService.js';

export const getChart = async (req, res) => {
  try {
    const chart = await getChartData();
    console.log('📈 Chart data:', chart);
    res.json(chart);
  } catch (error) {
    console.error('Lỗi chartController:', error);
    res.status(500).json({ message: 'Lỗi load biểu đồ' });
  }
};
