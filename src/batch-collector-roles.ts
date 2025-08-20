import { createClients } from './config/clients.js';
import { BatchCollectorUpgradeableABI } from './contracts/BatchCollectorUpgradeable.abi.js';
import { Address } from 'viem';
import dotenv from 'dotenv';

dotenv.config();

export async function grantBatchCollectorRole(contractAddress: Address, collectorAddresses: string[], network: string) {
  console.log('🎯 Batch Collector Role Grant Tool');
  
  try {
    if (!collectorAddresses || collectorAddresses.length === 0) {
      throw new Error('❌ No batch collector addresses provided');
    }
    
    const { publicClient, walletClient, account } = createClients(network);
    
    if (!walletClient || !account) {
      throw new Error('❌ PRIVATE_KEY not set in .env file. Cannot perform transactions.');
    }
    
    console.log('📄 Contract Address:', contractAddress);
    console.log('👤 Your Address:', account.address);
    console.log('🌐 Network:', publicClient.chain.name);
    
    // Get the BATCH_PROCESSOR_ROLE value
    const batchProcessorRole = await publicClient.readContract({
      address: contractAddress,
      abi: BatchCollectorUpgradeableABI,
      functionName: 'BATCH_PROCESSOR_ROLE'
    }) as string;
    
    console.log('🔑 BATCH_PROCESSOR_ROLE:', batchProcessorRole);
    
    const addressesToGrant: Address[] = collectorAddresses as Address[];
    
    console.log('\n📋 Addresses to grant BATCH_PROCESSOR_ROLE:', addressesToGrant);
    
    // Check current role status
    console.log('\n🔍 Checking current role status...');
    for (const address of addressesToGrant) {
      try {
        const hasRole = await publicClient.readContract({
          address: contractAddress,
          abi: BatchCollectorUpgradeableABI,
          functionName: 'hasRole',
          args: [batchProcessorRole, address]
        }) as boolean;
        
        console.log(`  ${address}: ${hasRole ? '✅ Already has role' : '❌ Does not have role'}`);
      } catch (error) {
        console.log(`  ${address}: ❓ Could not check role status`);
      }
    }
    
    // Grant roles
    console.log('\n🔨 Granting BATCH_PROCESSOR_ROLE to addresses...');
    
    for (const address of addressesToGrant) {
      try {
        console.log(`\n⏳ Granting role to ${address}...`);
        
        const tx = await walletClient.writeContract({
          address: contractAddress,
          abi: BatchCollectorUpgradeableABI,
          functionName: 'grantRole',
          args: [batchProcessorRole, address]
        });
        
        console.log('📤 Transaction hash:', tx);
        console.log('⏳ Waiting for confirmation...');
        
        const receipt = await publicClient.waitForTransactionReceipt({ hash: tx });
        
        if (receipt.status === 'success') {
          console.log(`✅ Role granted successfully to ${address}!`);
          console.log('🧾 Transaction receipt:', receipt.transactionHash);
          console.log('⛽ Gas used:', receipt.gasUsed.toString());
        } else {
          console.log(`❌ Transaction failed for ${address}`);
        }
      } catch (error) {
        console.error(`❌ Error granting role to ${address}:`, error);
      }
    }
    
    // Verify role status
    console.log('\n✅ Verifying role status...');
    for (const address of addressesToGrant) {
      try {
        const hasRole = await publicClient.readContract({
          address: contractAddress,
          abi: BatchCollectorUpgradeableABI,
          functionName: 'hasRole',
          args: [batchProcessorRole, address]
        }) as boolean;
        
        console.log(`  ${address}: ${hasRole ? '✅ Successfully granted role' : '❌ Failed to grant role'}`);
      } catch (error) {
        console.log(`  ${address}: ❓ Could not verify role status`);
      }
    }
    
  } catch (error) {
    console.error('❌ Error:', error);
  }
}

export async function revokeBatchCollectorRole(contractAddress: Address, collectorAddresses: string[], network: string) {
  console.log('🎯 Batch Collector Role Revoke Tool');
  
  try {
    if (!collectorAddresses || collectorAddresses.length === 0) {
      throw new Error('❌ No batch collector addresses provided');
    }
    
    const { publicClient, walletClient, account } = createClients(network);
    
    if (!walletClient || !account) {
      throw new Error('❌ PRIVATE_KEY not set in .env file. Cannot perform transactions.');
    }
    
    console.log('📄 Contract Address:', contractAddress);
    console.log('👤 Your Address:', account.address);
    console.log('🌐 Network:', publicClient.chain.name);
    
    // Get the BATCH_PROCESSOR_ROLE value
    const batchProcessorRole = await publicClient.readContract({
      address: contractAddress,
      abi: BatchCollectorUpgradeableABI,
      functionName: 'BATCH_PROCESSOR_ROLE'
    }) as string;
    
    console.log('🔑 BATCH_PROCESSOR_ROLE:', batchProcessorRole);
    
    const addressesToRevoke: Address[] = collectorAddresses as Address[];
    
    console.log('\n📋 Addresses to revoke BATCH_PROCESSOR_ROLE:', addressesToRevoke);
    
    // Revoke roles
    console.log('\n🔨 Revoking BATCH_PROCESSOR_ROLE from addresses...');
    
    for (const address of addressesToRevoke) {
      try {
        console.log(`\n⏳ Revoking role from ${address}...`);
        
        const tx = await walletClient.writeContract({
          address: contractAddress,
          abi: BatchCollectorUpgradeableABI,
          functionName: 'revokeRole',
          args: [batchProcessorRole, address]
        });
        
        console.log('📤 Transaction hash:', tx);
        console.log('⏳ Waiting for confirmation...');
        
        const receipt = await publicClient.waitForTransactionReceipt({ hash: tx });
        
        if (receipt.status === 'success') {
          console.log(`✅ Role revoked successfully from ${address}!`);
          console.log('🧾 Transaction receipt:', receipt.transactionHash);
          console.log('⛽ Gas used:', receipt.gasUsed.toString());
        } else {
          console.log(`❌ Transaction failed for ${address}`);
        }
      } catch (error) {
        console.error(`❌ Error revoking role from ${address}:`, error);
      }
    }
    
  } catch (error) {
    console.error('❌ Error:', error);
  }
}

export async function checkBatchCollectorRole(contractAddress: Address, collectorAddresses: string[], network: string) {
  console.log('🔍 Batch Collector Role Status Checker');
  
  try {
    if (!collectorAddresses || collectorAddresses.length === 0) {
      throw new Error('❌ No batch collector addresses provided');
    }
    
    const { publicClient } = createClients(network);
    
    console.log('📄 Contract Address:', contractAddress);
    console.log('🌐 Network:', publicClient.chain.name);
    
    // Get the BATCH_PROCESSOR_ROLE value
    const batchProcessorRole = await publicClient.readContract({
      address: contractAddress,
      abi: BatchCollectorUpgradeableABI,
      functionName: 'BATCH_PROCESSOR_ROLE'
    }) as string;
    
    console.log('🔑 BATCH_PROCESSOR_ROLE:', batchProcessorRole);
    
    const addressesToCheck: Address[] = collectorAddresses as Address[];
    
    console.log('\n📋 Checking BATCH_PROCESSOR_ROLE status for addresses:');
    
    for (const address of addressesToCheck) {
      try {
        const hasRole = await publicClient.readContract({
          address: contractAddress,
          abi: BatchCollectorUpgradeableABI,
          functionName: 'hasRole',
          args: [batchProcessorRole, address]
        }) as boolean;
        
        console.log(`  ${address}: ${hasRole ? '✅ Has BATCH_PROCESSOR_ROLE' : '❌ Does not have BATCH_PROCESSOR_ROLE'}`);
      } catch (error) {
        console.log(`  ${address}: ❓ Error checking role status - ${error}`);
      }
    }
    
  } catch (error) {
    console.error('❌ Error:', error);
  }
}
