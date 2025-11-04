import { createProductService } from '../services/productService.js';

export const createProduct = async (req, res) => {
  try {
    const product = await createProductService(req.body, req.user.id);
    res.status(201).json({ product });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server' });
  }
};