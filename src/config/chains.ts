import { Chain, sepolia, baseSepolia } from 'viem/chains';

export const supportedChains: Record<string, Chain> = {
  sepolia,
  baseSepolia
};

export const getChainById = (chainId: number): Chain | undefined => {
  return Object.values(supportedChains).find(chain => chain.id === chainId);
};

export const getChainByName = (name: string): Chain | undefined => {
  return supportedChains[name];
};
