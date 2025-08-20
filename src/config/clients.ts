import { createPublicClient, createWalletClient, http, Chain } from 'viem';
import { privateKeyToAccount } from 'viem/accounts';
import { supportedChains } from './chains.js';
import dotenv from 'dotenv';

dotenv.config();

export const createClients = (chainName: string): any => {
  const chain = supportedChains[chainName];
  
  if (!chain) {
    throw new Error(`Unsupported chain: ${chainName}`);
  }

  // Create public client for reading blockchain data
  const publicClient = createPublicClient({
    chain,
    transport: http(getRpcUrl(chainName))
  });

  // Create wallet client for sending transactions (if private key is provided)
  let walletClient = null;
  let account = null;
  
  if (process.env.PRIVATE_KEY) {
    account = privateKeyToAccount(process.env.PRIVATE_KEY as `0x${string}`);
    walletClient = createWalletClient({
      account,
      chain,
      transport: http(getRpcUrl(chainName))
    });
  }

  return {
    publicClient,
    walletClient,
    account,
    chain
  };
};

const getRpcUrl = (chainName: string): string => {
  const rpcUrls: Record<string, string> = {
    sepolia: process.env.SEPOLIA_RPC_URL || 'https://rpc.sepolia.org',
    baseSepolia: process.env.BASE_SEPOLIA_RPC_URL || 'https://sepolia.base.org'
  };

  if (!rpcUrls[chainName]) {
    throw new Error(`Unsupported network: ${chainName}. Supported networks: sepolia, baseSepolia`);
  }

  return rpcUrls[chainName];
};
