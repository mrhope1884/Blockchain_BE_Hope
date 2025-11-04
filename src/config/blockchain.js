import { ethers } from 'ethers';

const INFURA_URL = process.env.INFURA_URL || 'https://sepolia.infura.io/v3/YOUR-API-KEY';
const PRIVATE_KEY = process.env.PRIVATE_KEY;
const CONTRACT_ADDRESS = process.env.CONTRACT_ADDRESS;

// ABI của smart contract
export const CONTRACT_ABI = [
  "function createProduct(string productId, string name, string manufacturer, string batchNumber, uint256 manufactureDate, bytes32 productHash) external",
  "function verifyProduct(bytes32 productHash, string location) external returns (bool)",
  "function getProduct(bytes32 productHash) external view returns (string, string, string, string, uint256, address, uint256, uint256)",
  "function isProductAuthentic(bytes32 productHash) external view returns (bool)",
  "event ProductCreated(bytes32 indexed productHash, string productId, string name, address creator)",
  "event ProductVerified(bytes32 indexed productHash, address verifier, uint256 timestamp)"
];

let provider, wallet, contract;

// Khởi tạo kết nối Ethereum
try {
  provider = new ethers.JsonRpcProvider(INFURA_URL);

  if (PRIVATE_KEY && CONTRACT_ADDRESS) {
    wallet = new ethers.Wallet(PRIVATE_KEY, provider);
    contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, wallet);
    console.log('✅ Blockchain configuration loaded');
  } else {
    console.warn('⚠️ Missing PRIVATE_KEY or CONTRACT_ADDRESS');
  }
} catch (error) {
  console.error('❌ Blockchain connection failed:', error.message);
}

export { provider, wallet, contract, CONTRACT_ADDRESS as contractAddress };
