import express from 'express';
import { getChart } from '../controllers/chartController.js';
import { authMiddleware, adminMiddleware } from '../middleware/auth.js';

const router = express.Router();
router.get('/', authMiddleware, adminMiddleware, getChart);

export default router;