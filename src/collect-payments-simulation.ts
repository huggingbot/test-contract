import { createClients } from './config/clients.js';
import { BatchCollectorUpgradeableABI } from './contracts/BatchCollectorUpgradeable.abi.js';
import { Address, formatEther, formatUnits, parseUnits } from 'viem';
import dotenv from 'dotenv';

dotenv.config();

interface PaymentRequest {
  from: Address;
  token: Address;
  amount: string;
  paymentId: string;
}

interface PaymentResult {
  from: Address;
  success: boolean;
  token: Address;
  amount: bigint;
  paymentId: string;
  failureReason: string;
}

export async function simulateCollectPayments(contractAddress: Address, paymentRequestsJson: string, network: string) {
  console.log('🎯 Batch Payment Collection Simulator');
  
  try {
    // Parse payment requests from JSON
    let paymentRequests: PaymentRequest[];
    try {
      paymentRequests = JSON.parse(paymentRequestsJson);
    } catch (error) {
      throw new Error('❌ Invalid PAYMENT_REQUESTS JSON format. Expected array of {from, token, amount, paymentId}');
    }
    
    if (!Array.isArray(paymentRequests) || paymentRequests.length === 0) {
      throw new Error('❌ PAYMENT_REQUESTS must be a non-empty array');
    }
    
    const { publicClient, walletClient, account } = createClients(network);
    
    if (!walletClient || !account) {
      throw new Error('❌ PRIVATE_KEY not set in .env file. Cannot simulate transactions.');
    }
    
    console.log('📄 Contract Address:', contractAddress);
    console.log('👤 Simulator Address:', account.address);
    console.log('🌐 Network:', publicClient.chain.name);
    console.log('🔢 Payment Requests:', paymentRequests.length);
    
    // Get token decimals for each unique token
    const uniqueTokens = [...new Set(paymentRequests.map(req => req.token))];
    const tokenDecimals = new Map<string, number>();
    
    for (const token of uniqueTokens) {
      try {
        const decimals = await publicClient.readContract({
          address: token as Address,
          abi: [{"inputs":[],"name":"decimals","outputs":[{"internalType":"uint8","name":"","type":"uint8"}],"stateMutability":"view","type":"function"}],
          functionName: 'decimals'
        }) as number;
        tokenDecimals.set(token, decimals);
        console.log(`🔢 Token ${token}: ${decimals} decimals`);
      } catch (error) {
        console.log(`⚠️  Could not fetch decimals for ${token}, assuming 18`);
        tokenDecimals.set(token, 18);
      }
    }
    
    // Format payment requests for contract call
    const formattedPayments = paymentRequests.map(request => ({
      from: request.from as Address,
      token: request.token as Address,
      amount: parseUnits(request.amount, tokenDecimals.get(request.token) || 18),
      paymentId: request.paymentId as `0x${string}`
    }));
    
    console.log('\n📋 Payment Requests to Simulate:');
    formattedPayments.forEach((payment, index) => {
      const decimals = tokenDecimals.get(payment.token) || 18;
      console.log(`  ${index + 1}. From: ${payment.from}`);
      console.log(`     Token: ${payment.token}`);
      console.log(`     Amount: ${formatUnits(payment.amount, decimals)} tokens`);
      console.log(`     Payment ID: ${payment.paymentId}`);
      console.log('');
    });
    
    // Check if the caller has the required role
    console.log('🔍 Checking BATCH_PROCESSOR_ROLE...');
    const batchProcessorRole = await publicClient.readContract({
      address: contractAddress,
      abi: BatchCollectorUpgradeableABI,
      functionName: 'BATCH_PROCESSOR_ROLE'
    }) as string;
    
    const hasRole = await publicClient.readContract({
      address: contractAddress,
      abi: BatchCollectorUpgradeableABI,
      functionName: 'hasRole',
      args: [batchProcessorRole, account.address]
    }) as boolean;
    
    console.log(`👤 Address ${account.address}: ${hasRole ? '✅ Has BATCH_PROCESSOR_ROLE' : '❌ Missing BATCH_PROCESSOR_ROLE'}`);
    
    if (!hasRole) {
      console.log('⚠️  Warning: Account does not have BATCH_PROCESSOR_ROLE. Simulation may fail.');
    }
    
    // Simulate the transaction
    console.log('\n🔄 Simulating collectPayments transaction...');
    
    try {
      const simulation = await publicClient.simulateContract({
        address: contractAddress,
        abi: BatchCollectorUpgradeableABI,
        functionName: 'collectPayments',
        args: [formattedPayments],
        account: account.address
      });
      
      console.log('✅ Simulation successful!');
      console.log('⛽ Estimated Gas:', simulation.request.gas?.toString() || 'N/A');
      
      // Parse and display results
      const results = simulation.result as PaymentResult[];
      console.log('\n📊 Simulation Results:');
      console.log('═'.repeat(50));
      
      let successCount = 0;
      let failureCount = 0;
      
      results.forEach((result, index) => {
        const decimals = tokenDecimals.get(result.token) || 18;
        console.log(`\n${index + 1}. Payment Result:`);
        console.log(`   From: ${result.from}`);
        console.log(`   Token: ${result.token}`);
        console.log(`   Amount: ${formatUnits(result.amount, decimals)} tokens`);
        console.log(`   Payment ID: ${result.paymentId}`);
        console.log(`   Status: ${result.success ? '✅ SUCCESS' : '❌ FAILED'}`);
        
        if (!result.success) {
          console.log(`   Failure Reason: ${result.failureReason}`);
          failureCount++;
        } else {
          successCount++;
        }
      });
      
      console.log('\n📈 Summary:');
      console.log(`   Total Requests: ${results.length}`);
      console.log(`   Successful: ${successCount} ✅`);
      console.log(`   Failed: ${failureCount} ❌`);
      console.log(`   Success Rate: ${((successCount / results.length) * 100).toFixed(1)}%`);
      
      // Show what tokens would be collected
      if (successCount > 0) {
        console.log('\n💰 Tokens That Would Be Collected:');
        const tokenSummary = new Map<string, bigint>();
        
        results.forEach(result => {
          if (result.success) {
            const current = tokenSummary.get(result.token) || 0n;
            tokenSummary.set(result.token, current + result.amount);
          }
        });
        
        tokenSummary.forEach((amount, token) => {
          const decimals = tokenDecimals.get(token) || 18;
          console.log(`   ${token}: ${formatUnits(amount, decimals)} tokens`);
        });
      }
      
    } catch (simulationError: any) {
      console.log('❌ Simulation failed!');
      
      if (simulationError.message?.includes('AccessControlUnauthorizedAccount')) {
        console.log('🔐 Error: Account does not have BATCH_PROCESSOR_ROLE');
      } else if (simulationError.message?.includes('Paused')) {
        console.log('⏸️  Error: Contract is paused');
      } else if (simulationError.message?.includes('NoPaymentsToProcess')) {
        console.log('🚫 Error: No valid payments to process');
      } else {
        console.log('💥 Error Details:', simulationError.message);
      }
      
      // Try to get more detailed error information
      if (simulationError.data) {
        console.log('📜 Raw Error Data:', simulationError.data);
      }
    }
    
  } catch (error: any) {
    console.error('❌ Error:', error.message);
  }
}

export async function validatePaymentRequests(contractAddress: Address, paymentRequestsJson: string, network: string) {
  console.log('🔍 Payment Request Validator');
  
  try {
    // Parse payment requests from JSON
    let paymentRequests: PaymentRequest[];
    try {
      paymentRequests = JSON.parse(paymentRequestsJson);
    } catch (error) {
      throw new Error('❌ Invalid PAYMENT_REQUESTS JSON format');
    }
    
    const { publicClient } = createClients(network);
    
    console.log('📄 Contract Address:', contractAddress);
    console.log('🌐 Network:', publicClient.chain.name);
    
    // Get token decimals for each unique token
    const uniqueTokens = [...new Set(paymentRequests.map(req => req.token))];
    const tokenDecimals = new Map<string, number>();
    
    for (const token of uniqueTokens) {
      try {
        const decimals = await publicClient.readContract({
          address: token as Address,
          abi: [{"inputs":[],"name":"decimals","outputs":[{"internalType":"uint8","name":"","type":"uint8"}],"stateMutability":"view","type":"function"}],
          functionName: 'decimals'
        }) as number;
        tokenDecimals.set(token, decimals);
        console.log(`🔢 Token ${token}: ${decimals} decimals`);
      } catch (error) {
        console.log(`⚠️  Could not fetch decimals for ${token}, assuming 18`);
        tokenDecimals.set(token, 18);
      }
    }

    // Format payment requests for validation call
    const validationRequests = paymentRequests.map(request => ({
      from: request.from as Address,
      token: request.token as Address,
      amount: parseUnits(request.amount, tokenDecimals.get(request.token) || 18)
    }));
    
    console.log('\n🔍 Validating payment requests...');
    
    const validation = await publicClient.readContract({
      address: contractAddress,
      abi: BatchCollectorUpgradeableABI,
      functionName: 'validatePayments',
      args: [validationRequests]
    }) as { canPay: boolean[]; failureReasons: string[]; blockNumber: bigint };
    
    console.log('\n📊 Validation Results:');
    console.log('═'.repeat(50));
    
    let validCount = 0;
    let invalidCount = 0;
    
    paymentRequests.forEach((request, index) => {
      const canPay = validation.canPay[index];
      const reason = validation.failureReasons[index];
      
      console.log(`\n${index + 1}. Payment Request:`);
      console.log(`   From: ${request.from}`);
      console.log(`   Token: ${request.token}`);
      console.log(`   Amount: ${request.amount} tokens`);
      console.log(`   Status: ${canPay ? '✅ VALID' : '❌ INVALID'}`);
      
      if (!canPay && reason) {
        console.log(`   Reason: ${reason}`);
        invalidCount++;
      } else {
        validCount++;
      }
    });
    
    console.log('\n📈 Validation Summary:');
    console.log(`   Total Requests: ${paymentRequests.length}`);
    console.log(`   Valid: ${validCount} ✅`);
    console.log(`   Invalid: ${invalidCount} ❌`);
    console.log(`   Valid Rate: ${((validCount / paymentRequests.length) * 100).toFixed(1)}%`);
    console.log(`   Block Number: ${validation.blockNumber.toString()}`);
    
  } catch (error: any) {
    console.error('❌ Error:', error.message);
  }
}
