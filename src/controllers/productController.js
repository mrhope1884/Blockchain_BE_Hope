// controllers/productController.js
import { createProductService } from '../services/productService.js';
import { PrismaClient } from '@prisma/client';
import QRCode from 'qrcode';

const prisma = new PrismaClient();

// Tạo sản phẩm
export const createProduct = async (req, res) => {
  try {
    const product = await createProductService(req.body, req.user.id);
    res.status(201).json({ product });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi tạo sản phẩm', error: error.message });
  }
};

// Lấy danh sách
export const getProducts = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 6;
    const search = req.query.search || '';
    const skip = (page - 1) * limit;

    const where = search ?{
      OR: [
        { name: { contains: search, mode: 'insensitive' } },
        { manufacturer: { contains: search, mode: 'insensitive' } },
        { batchNumber: { contains: search, mode: 'insensitive' } }
      ]
    }:{};
     if (req.user.role === 'USER') {
      where.createdById = req.user.id;
    }
    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where: { createdById: req.user.id },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit
      }),
      prisma.product.count({ where: { createdById: req.user.id } })
    ]);

    const totalPages = Math.ceil(total / limit);

    res.json({
      products,
      pagination: { total, page, limit, totalPages }
    });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server' });
  }
};

// Lấy theo ID
// Trong hàm getProductById
export const getProductById = async (req, res) => {
  try {
    const product = await prisma.product.findUnique({
      where: { id: req.params.id },
      include: { 
        verifications: { 
          take: 50, // ✅ Tăng lên để lấy đủ
          orderBy: { verifiedAt: 'desc' } 
        },
        createdBy: {
          select: {
            email: true,
            fullName: true
          }
        }
      }
    });
    
    if (!product) {
      return res.status(404).json({ message: 'Không tìm thấy sản phẩm' });
    }
    
    res.json({ product });
  } catch (error) {
    console.error('Get product error:', error);
    res.status(500).json({ message: 'Lỗi server', error: error.message });
  }
};

// Lấy QR code
export const getQRCode = async (req, res) => {
  try {
    const product = await prisma.product.findUnique({ where: { id: req.params.id } });
    if (!product) return res.status(404).json({ message: 'Không tồn tại' });

    if (product.qrCodeUrl) {
      return res.json({ qrCode: product.qrCodeUrl, productId: product.id });
    }

    const qrData = JSON.stringify({
      productId: product.id,
      productHash: product.productHash,
      verifyUrl: `${req.protocol}://${req.get('host')}/verify/${product.productHash}`
    });

    const qrCodeUrl = await QRCode.toDataURL(qrData);
    await prisma.product.update({
      where: { id: product.id },
      data: { qrCodeUrl }
    });

    res.json({ qrCode: qrCodeUrl, productId: product.id });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi tạo QR' });
  }
};

// Xác thực sản phẩm (QUAN TRỌNG NHẤT)
// ======================= XÁC THỰC SẢN PHẨM =======================
export const verifyProduct = async (req, res) => {
  try {
    // ✅ Lấy hash từ body (FE gửi dạng { productHash: "..." })
    const hash = (req.body.hash || req.body.productHash || '').trim().toLowerCase();

    if (!hash) {
      return res.status(400).json({ message: 'Thiếu hash trong yêu cầu' });
    }

    const product = await prisma.product.findUnique({
      where: { productHash: hash },
    });

    if (!product) {
  const fakeVerification = await prisma.verification.create({
    data: {
      productId: null,
      isAuthentic:false
    },
  });

  return res.json({
    isAuthentic: false,
    status: 'FAKE',
    message: 'HÀNG GIẢ! ĐÃ GHI NHẬN!',
    verification: fakeVerification
  });
}

    

    // ✅ Ghi log xác thực thành công
    await prisma.verification.create({
      data: {
        productId: product.id,
        isAuthentic: true,
        location: req.headers['x-location'] || 'Unknown',
        ipAddress: req.ip,
        deviceInfo: req.headers['user-agent'] || 'Web',
      },
    });

    await prisma.product.update({
      where: { id: product.id },
      data: { verificationCount: { increment: 1 } },
    });

    return res.json({
  isAuthentic: true,
  status: 'AUTHENTIC', // ✅ thêm dòng này
  message: 'SẢN PHẨM CHÍNH HÃNG!',
  product: {
    name: product.name,
    manufacturer: product.manufacturer,
    batchNumber: product.batchNumber,
    manufactureDate: product.manufactureDate,
    verificationCount: product.verificationCount + 1
  },
  blockchain: {
    verified: true,
    txHash: product.txHash || null,
    blockNumber: product.blockNumber || null
  }
});

  } catch (error) {
    console.error('Verify error:', error);
    res.status(500).json({ message: 'Lỗi server', error: error.message });
  }
};



// Lấy theo hash
export const getProductByHash = async (req, res) => {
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

    if (!product) return res.status(404).json({ message: 'Không tồn tại' });
    res.json({ product });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server' });
  }
};