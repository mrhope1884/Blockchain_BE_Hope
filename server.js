// server.js
import dotenv from 'dotenv';
import express from 'express';
import cors from 'cors';
import { PrismaClient } from '@prisma/client';

// Load environment variables
dotenv.config();

const app = express();
const prisma = new PrismaClient();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Import routes (ESM style)
import authRoutes from './src/routes/auth.js';
import productRoutes from './src/routes/product.routes.js';
import statsRoutes from './src/routes/stats.js';
import chartRoutes from './src/routes/chart.js'

// Use routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/stats', statsRoutes);
app.use('/api/chart',chartRoutes)
// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    message: 'Server is running',
    timestamp: new Date().toISOString(),
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({
    message: 'Internal server error',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined,
  });
});

// Start server
app.listen(PORT, async () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📊 API: http://localhost:${PORT}/api`);

  try {
    await prisma.$connect();
    console.log('✅ Database connected');
  } catch (error) {
    console.error('❌ Database connection failed:', error.message);
  }

  // Initialize blockchain
  try {
    const blockchainModule = await import('./src/config/blockchain.js');
    const { contract, contractAddress } = blockchainModule;
    if (contract) {
      console.log('⛓️  Ethereum connected');
      console.log(`📝 Contract: ${contractAddress}`);
    } else {
      console.log('⚠️  Ethereum not configured (optional)');
    }
  } catch (error) {
    console.log('⚠️  Blockchain config not found (optional)');
  }

  // Create default admin
  try {
    const seedModule = await import('./src/seed/createAdmin.js');
    const { createDefaultAdmin } = seedModule;
    await createDefaultAdmin();
  } catch (error) {
    console.error('⚠️  Could not create admin:', error.message);
  }

  console.log('\n📚 Available routes:');
  console.log('   POST   /api/auth/register');
  console.log('   POST   /api/auth/login');
  console.log('   GET    /api/auth/me');
  console.log('   POST   /api/products');
  console.log('   GET    /api/products');
  console.log('   POST   /api/products/verify');
  console.log('   GET    /api/stats');
  console.log('\n✨ Server ready!\n');
});

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('\n👋 Shutting down gracefully...');
  await prisma.$disconnect();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  await prisma.$disconnect();
  process.exit(0);
});
