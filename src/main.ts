import { whitelistTokens, removeFromWhitelist, checkWhitelistStatus } from './whitelist-tokens.js';
import { grantBatchCollectorRole, revokeBatchCollectorRole, checkBatchCollectorRole } from './batch-collector-roles.js';
import { simulateCollectPayments, validatePaymentRequests } from './collect-payments-simulation.js';
import { mintTokens, burnTokens, checkTokenBalances, getTokenInfo, transferTokens, approveTokens, checkAllowances } from './erc20-token.js';
import { Address } from 'viem';
import dotenv from 'dotenv';

dotenv.config();

// Main function to handle command line arguments
async function main() {
  const action = process.argv[2];
  
  if (!action) {
    console.log('🎯 Contract Management Tool');
    console.log('');
    console.log('Token Whitelisting:');
    console.log('  npm run whitelist-tokens        - Add tokens to BatchCollector whitelist');
    console.log('  npm run remove-from-whitelist   - Remove tokens from BatchCollector whitelist');
    console.log('  npm run check-whitelist-status  - Check token whitelist status');
    console.log('');
    console.log('Role Management:');
    console.log('  npm run grant-batch-processor-role  - Grant BATCH_PROCESSOR_ROLE to addresses');
    console.log('  npm run revoke-batch-processor-role - Revoke BATCH_PROCESSOR_ROLE from addresses');
    console.log('  npm run check-batch-processor-role  - Check BATCH_PROCESSOR_ROLE status');
    console.log('');
    console.log('Payment Collection Simulation:');
    console.log('  npm run simulate-collect-payments   - Simulate collectPayments transaction');
    console.log('  npm run validate-payment-requests   - Validate payment requests before collection');
    console.log('');
    console.log('ERC20 Token Operations:');
    console.log('  npm run mint-erc20-tokens       - Mint ERC20 tokens to addresses');
    console.log('  npm run burn-erc20-tokens       - Burn ERC20 tokens from addresses');
    console.log('  npm run transfer-erc20-tokens   - Transfer ERC20 tokens between addresses');
    console.log('  npm run approve-erc20-tokens    - Approve ERC20 token spending allowances');
    console.log('  npm run check-erc20-balances    - Check ERC20 token balances for addresses');
    console.log('  npm run check-erc20-allowances  - Check ERC20 token spending allowances');
    console.log('  npm run get-erc20-token-info    - Get ERC20 token contract information');
    console.log('');
    console.log('Configure in .env file:');
    console.log('  CONTRACT_ADDRESS         - Your contract address');
    console.log('  TOKEN_CONTRACT_ADDRESS   - ERC20 token contract address');
    console.log('  TOKEN_ADDRESSES          - Comma-separated token addresses (for token operations)');
    console.log('  BATCH_COLLECTOR_ADDRESSES - Comma-separated addresses (for role operations)');
    console.log('  RECIPIENT_ADDRESSES      - Comma-separated recipient addresses (for ERC20 operations)');
    console.log('  SPENDER_ADDRESSES        - Comma-separated spender addresses (for approve/allowance operations)');
    console.log('  OWNER_ADDRESSES          - Comma-separated owner addresses (for allowance checking)');
    console.log('  TOKEN_AMOUNTS            - Comma-separated amounts (for ERC20 operations)');
    console.log('  PAYMENT_REQUESTS         - JSON array of payment requests (for simulation)');
    console.log('  NETWORK                  - sepolia or baseSepolia');
    console.log('  PRIVATE_KEY              - Your wallet private key');
    console.log('  SEPOLIA_RPC_URL          - Ethereum Sepolia RPC URL');
    console.log('  BASE_SEPOLIA_RPC_URL     - Base Sepolia RPC URL');
    return;
  }
  
  const contractAddress = process.env.CONTRACT_ADDRESS as Address;
  const tokenContractAddress = process.env.TOKEN_CONTRACT_ADDRESS as Address;
  const tokenAddressesStr = process.env.TOKEN_ADDRESSES;
  const batchCollectorAddressesStr = process.env.BATCH_COLLECTOR_ADDRESSES;
  const recipientAddressesStr = process.env.RECIPIENT_ADDRESSES;
  const spenderAddressesStr = process.env.SPENDER_ADDRESSES;
  const ownerAddressesStr = process.env.OWNER_ADDRESSES;
  const tokenAmountsStr = process.env.TOKEN_AMOUNTS;
  const paymentRequestsStr = process.env.PAYMENT_REQUESTS;
  const network = process.env.NETWORK;
  
  if (!contractAddress) {
    throw new Error('❌ CONTRACT_ADDRESS not set in .env file');
  }

  if (!network) {
    throw new Error('❌ NETWORK not set in .env file');
  }
  
  // Check required environment variables based on action
  const tokenActions = ['whitelist', 'remove', 'check'];
  const roleActions = ['grant-role', 'revoke-role', 'check-role'];
  const simulationActions = ['simulate', 'validate'];
  const erc20Actions = ['mint-tokens', 'burn-tokens', 'transfer-tokens', 'approve-tokens', 'check-balances', 'check-allowances', 'token-info'];
  
  if (tokenActions.includes(action)) {
    if (!tokenAddressesStr) {
      throw new Error('❌ TOKEN_ADDRESSES not set in .env file');
    }
    
    const tokenAddresses = tokenAddressesStr.split(',').map(addr => addr.trim());
    
    console.log('🌐 Network:', network);
    console.log('📄 Contract Address:', contractAddress);
    console.log('🎯 Token Addresses:', tokenAddresses);
    console.log('');
    
    switch (action) {
      case 'whitelist':
        await whitelistTokens(contractAddress, tokenAddresses, network);
        break;
      case 'remove':
        await removeFromWhitelist(contractAddress, tokenAddresses, network);
        break;
      case 'check':
        await checkWhitelistStatus(contractAddress, tokenAddresses, network);
        break;
    }
  } else if (roleActions.includes(action)) {
    if (!batchCollectorAddressesStr) {
      throw new Error('❌ BATCH_COLLECTOR_ADDRESSES not set in .env file');
    }
    
    const batchCollectorAddresses = batchCollectorAddressesStr.split(',').map(addr => addr.trim());
    
    console.log('🌐 Network:', network);
    console.log('📄 Contract Address:', contractAddress);
    console.log('👥 Batch Collector Addresses:', batchCollectorAddresses);
    console.log('');
    
    switch (action) {
      case 'grant-role':
        await grantBatchCollectorRole(contractAddress, batchCollectorAddresses, network);
        break;
      case 'revoke-role':
        await revokeBatchCollectorRole(contractAddress, batchCollectorAddresses, network);
        break;
      case 'check-role':
        await checkBatchCollectorRole(contractAddress, batchCollectorAddresses, network);
        break;
    }
  } else if (simulationActions.includes(action)) {
    if (!paymentRequestsStr) {
      throw new Error('❌ PAYMENT_REQUESTS not set in .env file');
    }
    
    console.log('🌐 Network:', network);
    console.log('📄 Contract Address:', contractAddress);
    console.log('💳 Payment Requests:', paymentRequestsStr.length > 100 ? 'JSON data (truncated)' : paymentRequestsStr);
    console.log('');
    
    switch (action) {
      case 'simulate':
        await simulateCollectPayments(contractAddress, paymentRequestsStr, network);
        break;
      case 'validate':
        await validatePaymentRequests(contractAddress, paymentRequestsStr, network);
        break;
    }
  } else if (erc20Actions.includes(action)) {
    if (!tokenContractAddress) {
      throw new Error('❌ TOKEN_CONTRACT_ADDRESS not set in .env file');
    }
    
    console.log('🌐 Network:', network);
    console.log('🪙 Token Contract Address:', tokenContractAddress);
    
    const requiresRecipients = ['mint-tokens', 'transfer-tokens'];
    const requiresSpenders = ['approve-tokens'];
    const requiresAmounts = ['mint-tokens', 'burn-tokens', 'transfer-tokens', 'approve-tokens'];
    const requiresBalanceAddresses = ['check-balances'];
    const requiresAllowanceAddresses = ['check-allowances'];
    
    if (requiresRecipients.includes(action)) {
      if (!recipientAddressesStr) {
        throw new Error('❌ RECIPIENT_ADDRESSES not set in .env file');
      }
    }
    
    if (requiresSpenders.includes(action)) {
      if (!spenderAddressesStr) {
        throw new Error('❌ SPENDER_ADDRESSES not set in .env file');
      }
    }
    
    if (requiresAmounts.includes(action)) {
      if (!tokenAmountsStr) {
        throw new Error('❌ TOKEN_AMOUNTS not set in .env file');
      }
    }
    
    if (requiresAllowanceAddresses.includes(action)) {
      if (!ownerAddressesStr || !spenderAddressesStr) {
        throw new Error('❌ OWNER_ADDRESSES and SPENDER_ADDRESSES required for allowance checking');
      }
    }
    
    switch (action) {
      case 'mint-tokens':
        const recipientAddresses = recipientAddressesStr!.split(',').map(addr => addr.trim());
        const mintAmounts = tokenAmountsStr!.split(',').map(amount => amount.trim());
        console.log('👥 Recipients:', recipientAddresses);
        console.log('💰 Amounts:', mintAmounts);
        console.log('');
        await mintTokens(tokenContractAddress, recipientAddresses, mintAmounts, network);
        break;
        
      case 'burn-tokens':
        const targetAddresses = (recipientAddressesStr || tokenAddressesStr || '').split(',').map(addr => addr.trim());
        const burnAmounts = tokenAmountsStr!.split(',').map(amount => amount.trim());
        if (targetAddresses.length === 0 || targetAddresses[0] === '') {
          throw new Error('❌ RECIPIENT_ADDRESSES or TOKEN_ADDRESSES required for burn operation');
        }
        console.log('🎯 Target Addresses:', targetAddresses);
        console.log('🔥 Burn Amounts:', burnAmounts);
        console.log('');
        await burnTokens(tokenContractAddress, targetAddresses, burnAmounts, network);
        break;
        
      case 'transfer-tokens':
        const transferRecipients = recipientAddressesStr!.split(',').map(addr => addr.trim());
        const transferAmounts = tokenAmountsStr!.split(',').map(amount => amount.trim());
        console.log('👥 Recipients:', transferRecipients);
        console.log('💸 Amounts:', transferAmounts);
        console.log('');
        await transferTokens(tokenContractAddress, transferRecipients, transferAmounts, network);
        break;
        
      case 'approve-tokens':
        const spenderAddresses = spenderAddressesStr!.split(',').map(addr => addr.trim());
        const approveAmounts = tokenAmountsStr!.split(',').map(amount => amount.trim());
        console.log('🎯 Spenders:', spenderAddresses);
        console.log('✅ Approval Amounts:', approveAmounts);
        console.log('');
        await approveTokens(tokenContractAddress, spenderAddresses, approveAmounts, network);
        break;
        
      case 'check-balances':
        const balanceAddresses = (recipientAddressesStr || tokenAddressesStr || '').split(',').map(addr => addr.trim());
        if (balanceAddresses.length === 0 || balanceAddresses[0] === '') {
          throw new Error('❌ RECIPIENT_ADDRESSES or TOKEN_ADDRESSES required for balance check');
        }
        console.log('📊 Checking addresses:', balanceAddresses);
        console.log('');
        await checkTokenBalances(tokenContractAddress, balanceAddresses, network);
        break;
        
      case 'check-allowances':
        const ownerAddresses = ownerAddressesStr!.split(',').map(addr => addr.trim());
        const allowanceSpenders = spenderAddressesStr!.split(',').map(addr => addr.trim());
        console.log('👤 Owners:', ownerAddresses);
        console.log('🎯 Spenders:', allowanceSpenders);
        console.log('');
        await checkAllowances(tokenContractAddress, ownerAddresses, allowanceSpenders, network);
        break;
        
      case 'token-info':
        console.log('');
        await getTokenInfo(tokenContractAddress, network);
        break;
    }
  } else {
    console.log('❌ Invalid action. Use one of the commands shown in "npm run help" or check the available commands above.');
    console.log('Run without arguments to see usage.');
  }
}

// Run if this file is executed directly
if (import.meta.url === new URL(process.argv[1], 'file://').href) {
  main().catch(error => {
    console.error('❌ Error:', error.message);
    process.exit(1);
  });
}