// routes/product.routes.js
import express from 'express';
import { authMiddleware, adminMiddleware } from '../middleware/auth.js';
import {
  createProduct,
  getProducts,
  getProductById,
  getQRCode,
  verifyProduct,
  getProductByHash
} from '../controllers/productController.js';

const router = express.Router();

// POST /api/products - Tạo sản phẩm
router.post('/', authMiddleware, adminMiddleware, createProduct);

// GET /api/products - Lấy danh sách
router.get('/', authMiddleware, getProducts);

// GET /api/products/:id
router.get('/:id', authMiddleware, getProductById);

// GET /api/products/:id/qrcode
router.get('/:id/qrcode', authMiddleware, getQRCode);

// POST /api/products/verify
// routes/product.routes.js
router.post('/verify', verifyProduct);

// GET /api/products/hash/:hash
router.get('/hash/:hash', getProductByHash);

export default router;