import { formatEther, parseEther, formatUnits, parseUnits } from 'viem';

/**
 * Format token amount based on decimals
 */
export function formatTokenAmount(amount: bigint, decimals: number): string {
  return formatUnits(amount, decimals);
}

/**
 * Parse token amount based on decimals
 */
export function parseTokenAmount(amount: string, decimals: number): bigint {
  return parseUnits(amount, decimals);
}

/**
 * Format ETH amount to readable string
 */
export function formatETH(amount: bigint): string {
  return formatEther(amount);
}

/**
 * Parse ETH amount from string
 */
export function parseETH(amount: string): bigint {
  return parseEther(amount);
}

/**
 * Truncate address for display
 */
export function truncateAddress(address: string, chars = 6): string {
  return `${address.substring(0, chars)}...${address.substring(address.length - chars)}`;
}

/**
 * Wait for a specified number of milliseconds
 */
export function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Check if a string is a valid Ethereum address
 */
export function isValidAddress(address: string): boolean {
  return /^0x[a-fA-F0-9]{40}$/.test(address);
}
