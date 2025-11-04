// scripts/deploy-contract.js
import 'dotenv/config';
import { ethers } from 'ethers';
import fs from 'fs';
import path from 'path';

// ABI & Bytecode từ Remix sau khi compile
const CONTRACT_JSON = {
  abi: [],       // Paste ABI từ Remix
  bytecode: ''   // Paste bytecode từ Remix
};

async function main() {
  try {
    console.log('🚀 Deploying ProductAuthentication contract...');

    const provider = new ethers.JsonRpcProvider(process.env.INFURA_URL);
    const wallet = new ethers.Wallet(process.env.PRIVATE_KEY, provider);

    console.log('📝 Deploying from wallet:', wallet.address);

    const balance = await provider.getBalance(wallet.address);
    console.log('💰 Wallet balance:', ethers.formatEther(balance), 'ETH');

    if (balance === 0n) {
      console.error('❌ Wallet has no ETH. Use Sepolia faucet: https://sepoliafaucet.com/');
      process.exit(1);
    }

    const factory = new ethers.ContractFactory(CONTRACT_JSON.abi, CONTRACT_JSON.bytecode, wallet);

    console.log('⏳ Deploying contract...');
    const contract = await factory.deploy();

    console.log('⏳ Waiting for deployment...');
    await contract.waitForDeployment();

    const contractAddress = await contract.getAddress();
    console.log('✅ Contract deployed to:', contractAddress);

    // Lưu vào .env
    const envPath = path.join(path.resolve(), '.env');
    let envContent = fs.existsSync(envPath) ? fs.readFileSync(envPath, 'utf8') : '';

    if (envContent.includes('CONTRACT_ADDRESS=')) {
      envContent = envContent.replace(/CONTRACT_ADDRESS=.*/, `CONTRACT_ADDRESS=${contractAddress}`);
    } else {
      envContent += `\nCONTRACT_ADDRESS=${contractAddress}`;
    }

    fs.writeFileSync(envPath, envContent);
    console.log('📝 Contract address saved to .env');

    console.log('\n📌 Verify on Etherscan:');
    console.log(`   https://sepolia.etherscan.io/address/${contractAddress}`);

  } catch (error) {
    console.error('❌ Deployment failed:', error);
    process.exit(1);
  }
}

main();
