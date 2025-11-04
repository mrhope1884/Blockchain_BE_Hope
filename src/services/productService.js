import { PrismaClient } from '@prisma/client';
import { ProductResponse } from '../dto/product.dto.js';
import QRCode from 'qrcode';
import { contract, contractAddress } from '../config/blockchain.js';
import { ethers } from 'ethers';

const prisma = new PrismaClient();

export const createProductService = async (data, userId) => {
  const productHash = ethers.keccak256(
    ethers.toUtf8Bytes(`${data.name}-${data.manufacturer}-${data.batchNumber}-${Date.now()}`)
  );

  const product = await prisma.product.create({
    data: {
      ...data,
      productHash,
      createdById: userId,
      manufactureDate: new Date(data.manufactureDate)
    }
  });

  // Blockchain
  if (contract) {
    try {
      const tx = await contract.createProduct(
        product.id, data.name, data.manufacturer,
        data.batchNumber,
        Math.floor(new Date(data.manufactureDate).getTime() / 1000),
        productHash
      );
      const receipt = await tx.wait();
      await prisma.product.update({
        where: { id: product.id },
        data: { txHash: receipt.hash, blockNumber: receipt.blockNumber }
      });
    } catch (err) { console.error('Blockchain error:', err); }
  }

  // QR
  const qrData = JSON.stringify({ productHash, productId: product.id });
  const qrCodeUrl = await QRCode.toDataURL(qrData);
  await prisma.product.update({ where: { id: product.id }, data: { qrCodeUrl } });

  return new ProductResponse(product);
};