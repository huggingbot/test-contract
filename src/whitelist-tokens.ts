import { createClients } from './config/clients.js';
import { BatchCollectorUpgradeableABI } from './contracts/BatchCollectorUpgradeable.abi.js';
import { Address } from 'viem';
import dotenv from 'dotenv';

dotenv.config();

export async function whitelistTokens(contractAddress: Address, tokenAddresses: string[], network: string) {
  console.log('🎯 Token Whitelisting Tool');
  
  try {
    if (!tokenAddresses || tokenAddresses.length === 0) {
      throw new Error('❌ No token addresses provided');
    }
    
    const { publicClient, walletClient, account } = createClients(network);
    
    if (!walletClient || !account) {
      throw new Error('❌ PRIVATE_KEY not set in .env file. Cannot perform transactions.');
    }
    
    console.log('📄 Contract Address:', contractAddress);
    console.log('👤 Your Address:', account.address);
    console.log('🌐 Network:', publicClient.chain.name);
    
    const tokensToWhitelist: Address[] = tokenAddresses as Address[];
    
    console.log('\n📋 Tokens to whitelist:', tokensToWhitelist);
    
    // Check current whitelist status
    console.log('\n🔍 Checking current whitelist status...');
    for (const token of tokensToWhitelist) {
      try {
        const isWhitelisted = await publicClient.readContract({
          address: contractAddress,
          abi: BatchCollectorUpgradeableABI,
          functionName: 'isTokenWhitelisted',
          args: [token]
        }) as boolean;
        
        console.log(`  ${token}: ${isWhitelisted ? '✅ Already whitelisted' : '❌ Not whitelisted'}`);
      } catch (error) {
        console.log(`  ${token}: ❓ Could not check status`);
      }
    }
    
    // Whitelist tokens
    console.log('\n🔨 Whitelisting tokens...');
    
    const tx = await walletClient.writeContract({
      address: contractAddress,
      abi: BatchCollectorUpgradeableABI,
      functionName: 'whitelistTokens',
      args: [tokensToWhitelist]
    });
    
    console.log('📤 Transaction hash:', tx);
    console.log('⏳ Waiting for confirmation...');
    
    const receipt = await publicClient.waitForTransactionReceipt({ hash: tx });
    
    if (receipt.status === 'success') {
      console.log('✅ Tokens whitelisted successfully!');
      console.log('🧾 Transaction receipt:', receipt.transactionHash);
      console.log('⛽ Gas used:', receipt.gasUsed.toString());
      
      // Verify whitelist status
      console.log('\n✅ Verifying whitelist status...');
      for (const token of tokensToWhitelist) {
        try {
          const isWhitelisted = await publicClient.readContract({
            address: contractAddress,
            abi: BatchCollectorUpgradeableABI,
            functionName: 'isTokenWhitelisted',
            args: [token]
          }) as boolean;
          
          console.log(`  ${token}: ${isWhitelisted ? '✅ Successfully whitelisted' : '❌ Failed to whitelist'}`);
        } catch (error) {
          console.log(`  ${token}: ❓ Could not verify status`);
        }
      }
    } else {
      console.log('❌ Transaction failed');
    }
    
  } catch (error) {
    console.error('❌ Error:', error);
  }
}

export async function removeFromWhitelist(contractAddress: Address, tokenAddresses: string[], network: string) {
  console.log('🎯 Token Removal Tool');
  
  try {
    if (!tokenAddresses || tokenAddresses.length === 0) {
      throw new Error('❌ No token addresses provided');
    }
    
    const { publicClient, walletClient, account } = createClients(network);
    
    if (!walletClient || !account) {
      throw new Error('❌ PRIVATE_KEY not set in .env file. Cannot perform transactions.');
    }
    
    const tokensToRemove: Address[] = tokenAddresses as Address[];
    
    console.log('📋 Tokens to remove:', tokensToRemove);
    
    const tx = await walletClient.writeContract({
      address: contractAddress,
      abi: BatchCollectorUpgradeableABI,
      functionName: 'removeTokensFromWhitelist',
      args: [tokensToRemove]
    });
    
    console.log('📤 Transaction hash:', tx);
    console.log('⏳ Waiting for confirmation...');
    
    const receipt = await publicClient.waitForTransactionReceipt({ hash: tx });
    
    if (receipt.status === 'success') {
      console.log('✅ Tokens removed from whitelist successfully!');
    }
    
  } catch (error) {
    console.error('❌ Error:', error);
  }
}

export async function checkWhitelistStatus(contractAddress: Address, tokenAddresses: string[], network: string) {
  console.log('🔍 Whitelist Status Checker');
  
  try {
    if (!tokenAddresses || tokenAddresses.length === 0) {
      throw new Error('❌ No token addresses provided');
    }
    
    const { publicClient } = createClients(network);
    
    const tokensToCheck: Address[] = tokenAddresses as Address[];
    
    console.log('📋 Checking whitelist status for tokens:');
    
    for (const token of tokensToCheck) {
      try {
        const isWhitelisted = await publicClient.readContract({
          address: contractAddress,
          abi: BatchCollectorUpgradeableABI,
          functionName: 'isTokenWhitelisted',
          args: [token]
        }) as boolean;
        
        console.log(`  ${token}: ${isWhitelisted ? '✅ Whitelisted' : '❌ Not whitelisted'}`);
      } catch (error) {
        console.log(`  ${token}: ❓ Error checking status - ${error}`);
      }
    }
    
  } catch (error) {
    console.error('❌ Error:', error);
  }
}


