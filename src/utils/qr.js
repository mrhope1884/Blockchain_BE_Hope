// src/utils/qr.js
const QRCode = require('qrcode');

/**
 * Generate QR code for product
 */
async function generateProductQR(productHash, productId, baseUrl) {
  const qrData = JSON.stringify({
    productHash,
    productId,
    verifyUrl: `${baseUrl}/api/products/verify/${productHash}`,
    timestamp: Date.now()
  });

  try {
    const qrCodeUrl = await QRCode.toDataURL(qrData, {
      width: 300,
      margin: 2,
      color: {
        dark: '#000000',
        light: '#FFFFFF'
      }
    });
    
    return qrCodeUrl;
  } catch (error) {
    console.error('QR generation error:', error);
    throw new Error('Failed to generate QR code');
  }
}

/**
 * Generate QR code as buffer (for download)
 */
async function generateProductQRBuffer(productHash, productId, baseUrl) {
  const qrData = JSON.stringify({
    productHash,
    productId,
    verifyUrl: `${baseUrl}/api/products/verify/${productHash}`
  });

  try {
    const buffer = await QRCode.toBuffer(qrData, {
      width: 500,
      margin: 2
    });
    
    return buffer;
  } catch (error) {
    console.error('QR buffer generation error:', error);
    throw new Error('Failed to generate QR buffer');
  }
}

module.exports = {
  generateProductQR,
  generateProductQRBuffer
};