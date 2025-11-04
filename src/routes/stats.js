import express from 'express';
import { getStats } from '../controllers/statsController.js';
import { authMiddleware, adminMiddleware } from '../middleware/auth.js';

const router = express.Router();

router.get('/', authMiddleware, adminMiddleware, getStats);

export default router;