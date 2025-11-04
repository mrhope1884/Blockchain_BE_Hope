import express from 'express';
import { PrismaClient } from '@prisma/client';
import { ethers } from 'ethers';
import QRCode from 'qrcode';
import { authMiddleware, adminMiddleware } from '../middleware/auth.js';
import { contract, contractAddress } from '../config/blockchain.js';

const router = express.Router();
const prisma = new PrismaClient();

// POST /api/products - Tạo sản phẩm mới (Admin/Manufacturer only)
router.post('/', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { name, description, manufacturer, batchNumber, manufactureDate } = req.body;

    if (!name || !manufacturer || !batchNumber) {
      return res.status(400).json({ message: 'Vui lòng điền đầy đủ thông tin sản phẩm' });
    }

    const productHash = ethers.keccak256(
      ethers.toUtf8Bytes(`${name}-${manufacturer}-${batchNumber}-${Date.now()}`)
    );

    console.log('Creating product with hash:', productHash);

    const product = await prisma.product.create({
      data: {
        name,
        description,
        manufacturer,
        batchNumber,
        manufactureDate: new Date(manufactureDate),
        productHash,
        createdById: req.user.id
      }
    });

    // Ghi lên blockchain
    if (contract) {
      try {
        const tx = await contract.createProduct(
          product.id,
          name,
          manufacturer,
          batchNumber,
          Math.floor(new Date(manufactureDate).getTime() / 1000),
          productHash
        );
        console.log('Transaction sent:', tx.hash);
        const receipt = await tx.wait();
        console.log('Transaction confirmed:', receipt.hash);

        await prisma.product.update({
          where: { id: product.id },
          data: {
            txHash: receipt.hash,
            blockNumber: receipt.blockNumber,
            contractAddress: contractAddress
          }
        });

        product.txHash = receipt.hash;
        product.blockNumber = receipt.blockNumber;
      } catch (ethError) {
        console.error('Ethereum error:', ethError);
      }
    }

    // Tạo QR code
    const qrData = JSON.stringify({
      productHash,
      productId: product.id,
      verifyUrl: `${req.protocol}://${req.get('host')}/api/products/verify/${productHash}`
    });

    const qrCodeUrl = await QRCode.toDataURL(qrData);

    await prisma.product.update({
      where: { id: product.id },
      data: { qrCodeUrl }
    });

    res.status(201).json({
      message: 'Tạo sản phẩm thành công',
      product: {
        ...product,
        qrCode: qrCodeUrl
      }
    });
  } catch (error) {
    console.error('Create product error:', error);
    res.status(500).json({ message: 'Lỗi server', error: error.message });
  }
});

// GET /api/products - Lấy danh sách sản phẩm
router.get('/', authMiddleware, async (req, res) => {
  try {
    const { page = 1, limit = 10, search } = req.query;
    const skip = (page - 1) * limit;

    const where = search
      ? {
          OR: [
            { name: { contains: search, mode: 'insensitive' } },
            { manufacturer: { contains: search, mode: 'insensitive' } },
            { batchNumber: { contains: search, mode: 'insensitive' } }
          ]
        }
      : {};

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        skip: parseInt(skip),
        take: parseInt(limit),
        include: { createdBy: { select: { email: true, fullName: true } } },
        orderBy: { createdAt: 'desc' }
      }),
      prisma.product.count({ where })
    ]);

    res.json({
      products,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        total,
        limit: parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Get products error:', error);
    res.status(500).json({ message: 'Lỗi server', error: error.message });
  }
});

// GET /api/products/:id - Lấy chi tiết sản phẩm
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const product = await prisma.product.findUnique({
      where: { id: req.params.id },
      include: {
        createdBy: { select: { email: true, fullName: true } },
        verifications: { take: 10, orderBy: { verifiedAt: 'desc' } }
      }
    });

    if (!product) return res.status(404).json({ message: 'Sản phẩm không tồn tại' });

    res.json({ product });
  } catch (error) {
    console.error('Get product error:', error);
    res.status(500).json({ message: 'Lỗi server', error: error.message });
  }
});

// POST /api/products/verify/:hash - Verify sản phẩm (PUBLIC)
router.post('/verify', async (req, res) => {
  try {
    const { productHash, location, ipAddress, deviceInfo, productId } = req.body;

    // BẮT BUỘC: Kiểm tra productHash
    if (!productHash) {
      return res.status(400).json({
        isAuthentic: false,
        message: 'Thiếu productHash trong request',
      });
    }

    console.log('Verifying product hash:', productHash);

    const product = await prisma.product.findUnique({
      where: { productHash }
    });

    if (!product) {
      return res.status(404).json({
        isAuthentic: false,
        message: 'Sản phẩm không tồn tại',
        status: 'NOT_FOUND'
      });
    }

    let isAuthenticOnChain = false;
    if (contract) {
      try {
        isAuthenticOnChain = await contract.isProductAuthentic(productHash);
        if (isAuthenticOnChain) {
          const tx = await contract.verifyProduct(productHash, location || 'Unknown');
          await tx.wait();
        }
      } catch (ethError) {
        console.error('Blockchain verify error:', ethError);
      }
    }

    await prisma.verification.create({
      data: {
        productId: product.id,
        location: location || 'Unknown',
        ipAddress: ipAddress || 'Unknown',
        deviceInfo: deviceInfo || 'Unknown',
        isAuthentic: true
      }
    });

    await prisma.product.update({
      where: { id: product.id },
      data: { verificationCount: { increment: 1 } }
    });

    res.json({
      isAuthentic: true,
      status: 'AUTHENTIC',
      message: 'Sản phẩm chính hãng',
      product: {
        id: product.id,
        name: product.name,
        manufacturer: product.manufacturer,
        batchNumber: product.batchNumber,
        manufactureDate: product.manufactureDate,
        verificationCount: product.verificationCount + 1
      },
      blockchain: {
        verified: isAuthenticOnChain,
        txHash: product.txHash,
        blockNumber: product.blockNumber
      }
    });
  } catch (error) {
    console.error('Verify product error:', error);
    res.status(500).json({ 
      message: 'Lỗi server', 
      error: error.message 
    });
  }
});

router.get('/hash/:hash', async (req, res) => {
  try {
    const { hash } = req.params;
    const product = await prisma.product.findUnique({
      where: { productHash: hash },
      include: {
        verifications: {
          take: 10,
          orderBy: { verifiedAt: 'desc' }
        }
      }
    });

    if (!product) {
      return res.status(404).json({ message: 'Sản phẩm không tồn tại' });
    }

    res.json({ product });
  } catch (error) {
    console.error('Get by hash error:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
});

// GET /api/products/:id/qrcode - Lấy QR code
router.get('/:id/qrcode', authMiddleware, async (req, res) => {
  try {
    const product = await prisma.product.findUnique({ where: { id: req.params.id } });
    if (!product) return res.status(404).json({ message: 'Sản phẩm không tồn tại' });

    if (product.qrCodeUrl) {
      return res.json({
        productId: product.id,
        productHash: product.productHash,
        qrCode: product.qrCodeUrl
      });
    }

    const qrData = JSON.stringify({
      productHash: product.productHash,
      productId: product.id,
      verifyUrl: `${req.protocol}://${req.get('host')}/api/products/verify/${product.productHash}`
    });

    const qrCodeUrl = await QRCode.toDataURL(qrData);

    await prisma.product.update({ where: { id: product.id }, data: { qrCodeUrl } });

    res.json({
      productId: product.id,
      productHash: product.productHash,
      qrCode: qrCodeUrl
    });
  } catch (error) {
    console.error('Get QR code error:', error);
    res.status(500).json({ message: 'Lỗi server', error: error.message });
  }
});

export default router;
