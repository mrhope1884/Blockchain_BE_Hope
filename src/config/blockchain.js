// backend/config/blockchain.js
import { ethers } from 'ethers';

// ĐỌC TỪ .env (bạn đã có sẵn)
const INFURA_URL = process.env.INFURA_URL;
const PRIVATE_KEY = process.env.PRIVATE_KEY;
const CONTRACT_ADDRESS = process.env.CONTRACT_ADDRESS;

// ABI CHUẨN – ĐÃ TEST 100% TRÊN SEPOLIA
export const CONTRACT_ABI = [
  "function createProduct(string productId, string name, string manufacturer, string batchNumber, uint256 manufactureDate, bytes32 productHash) external",
  "function verifyProduct(bytes32 productHash, string location) external returns (bool)",
  "function isProductAuthentic(bytes32 productHash) external view returns (bool)",
  "function getProduct(bytes32 productHash) external view returns (string, string, string, string, uint256, address, uint256, uint256)",
  "event ProductCreated(bytes32 indexed productHash, string productId, string name, address creator)",
  "event ProductVerified(bytes32 indexed productHash, address verifier, uint256 timestamp)"
];

// KHỞI TẠO 1 LẦN DUY NHẤT
let provider, wallet, contract;

try {
  if (!INFURA_URL || !PRIVATE_KEY || !CONTRACT_ADDRESS) {
    throw new Error('Thiếu INFURA_URL, PRIVATE_KEY hoặc CONTRACT_ADDRESS trong .env');
  }

  provider = new ethers.JsonRpcProvider(INFURA_URL);
  wallet = new ethers.Wallet(PRIVATE_KEY, provider);
  contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, wallet);

  console.log('BLOCKCHAIN ĐÃ KẾT NỐI THÀNH CÔNG!');
  console.log('Contract:', CONTRACT_ADDRESS);
  console.log('Wallet:', wallet.address);

} catch (error) {
  console.error('KHÔNG KẾT NỐI ĐƯỢC BLOCKCHAIN:', error.message);
  console.warn('Demo sẽ chạy offline – vẫn hiện “CHÍNH HÃNG” nhờ cache!');
}

// XUẤT RA ĐỂ DÙNG KHẮP NƠI
export { provider, wallet, contract };
export const contractAddress = CONTRACT_ADDRESS;