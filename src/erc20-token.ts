import { createClients } from './config/clients.js';
import { ERC20TokenABI } from './contracts/ERC20Token.abi.js';
import { Address, formatUnits, parseUnits } from 'viem';
import dotenv from 'dotenv';

dotenv.config();

export async function mintTokens(tokenAddress: Address, recipientAddresses: string[], amounts: string[], network: string) {
  console.log('🪙 ERC20 Token Minting Tool');
  
  try {
    if (!recipientAddresses || recipientAddresses.length === 0) {
      throw new Error('❌ No recipient addresses provided');
    }
    
    if (!amounts || amounts.length === 0) {
      throw new Error('❌ No amounts provided');
    }
    
    if (recipientAddresses.length !== amounts.length) {
      throw new Error('❌ Number of recipient addresses must match number of amounts');
    }
    
    const { publicClient, walletClient, account } = createClients(network);
    
    if (!walletClient || !account) {
      throw new Error('❌ PRIVATE_KEY not set in .env file. Cannot perform transactions.');
    }
    
    console.log('🪙 Token Address:', tokenAddress);
    console.log('👤 Your Address:', account.address);
    console.log('🌐 Network:', publicClient.chain.name);
    
    // Get token info first
    const [name, symbol, decimals] = await Promise.all([
      publicClient.readContract({
        address: tokenAddress,
        abi: ERC20TokenABI,
        functionName: 'name'
      }) as Promise<string>,
      publicClient.readContract({
        address: tokenAddress,
        abi: ERC20TokenABI,
        functionName: 'symbol'
      }) as Promise<string>,
      publicClient.readContract({
        address: tokenAddress,
        abi: ERC20TokenABI,
        functionName: 'decimals'
      }) as Promise<number>
    ]);
    
    console.log(`📄 Token: ${name} (${symbol}) - ${decimals} decimals`);
    
    // Mint tokens to each recipient
    console.log('\n🔨 Minting tokens...');
    
    for (let i = 0; i < recipientAddresses.length; i++) {
      const recipient = recipientAddresses[i] as Address;
      const amount = amounts[i];
      
      try {
        const amountWei = parseUnits(amount, decimals);
        
        console.log(`\n⏳ Minting ${amount} ${symbol} to ${recipient}...`);
        
        const tx = await walletClient.writeContract({
          address: tokenAddress,
          abi: ERC20TokenABI,
          functionName: 'mint',
          args: [recipient, amountWei]
        });
        
        console.log('📤 Transaction hash:', tx);
        console.log('⏳ Waiting for confirmation...');
        
        const receipt = await publicClient.waitForTransactionReceipt({ hash: tx });
        
        if (receipt.status === 'success') {
          console.log(`✅ Successfully minted ${amount} ${symbol} to ${recipient}!`);
          console.log('🧾 Transaction receipt:', receipt.transactionHash);
          console.log('⛽ Gas used:', receipt.gasUsed.toString());
          
          // Check new balance
          const newBalance = await publicClient.readContract({
            address: tokenAddress,
            abi: ERC20TokenABI,
            functionName: 'balanceOf',
            args: [recipient]
          }) as bigint;
          
          console.log(`💰 New balance: ${formatUnits(newBalance, decimals)} ${symbol}`);
        } else {
          console.log(`❌ Transaction failed for ${recipient}`);
        }
      } catch (error) {
        console.error(`❌ Error minting to ${recipient}:`, error);
      }
    }
    
  } catch (error) {
    console.error('❌ Error:', error);
  }
}

export async function burnTokens(tokenAddress: Address, targetAddresses: string[], amounts: string[], network: string) {
  console.log('🔥 ERC20 Token Burning Tool');
  
  try {
    if (!targetAddresses || targetAddresses.length === 0) {
      throw new Error('❌ No target addresses provided');
    }
    
    if (!amounts || amounts.length === 0) {
      throw new Error('❌ No amounts provided');
    }
    
    if (targetAddresses.length !== amounts.length) {
      throw new Error('❌ Number of target addresses must match number of amounts');
    }
    
    const { publicClient, walletClient, account } = createClients(network);
    
    if (!walletClient || !account) {
      throw new Error('❌ PRIVATE_KEY not set in .env file. Cannot perform transactions.');
    }
    
    console.log('🪙 Token Address:', tokenAddress);
    console.log('👤 Your Address:', account.address);
    console.log('🌐 Network:', publicClient.chain.name);
    
    // Get token info
    const [symbol, decimals] = await Promise.all([
      publicClient.readContract({
        address: tokenAddress,
        abi: ERC20TokenABI,
        functionName: 'symbol'
      }) as Promise<string>,
      publicClient.readContract({
        address: tokenAddress,
        abi: ERC20TokenABI,
        functionName: 'decimals'
      }) as Promise<number>
    ]);
    
    // Burn tokens from each target
    console.log('\n🔥 Burning tokens...');
    
    for (let i = 0; i < targetAddresses.length; i++) {
      const target = targetAddresses[i] as Address;
      const amount = amounts[i];
      
      try {
        const amountWei = parseUnits(amount, decimals);
        
        console.log(`\n⏳ Burning ${amount} ${symbol} from ${target}...`);
        
        const tx = await walletClient.writeContract({
          address: tokenAddress,
          abi: ERC20TokenABI,
          functionName: 'burn',
          args: [target, amountWei]
        });
        
        console.log('📤 Transaction hash:', tx);
        console.log('⏳ Waiting for confirmation...');
        
        const receipt = await publicClient.waitForTransactionReceipt({ hash: tx });
        
        if (receipt.status === 'success') {
          console.log(`✅ Successfully burned ${amount} ${symbol} from ${target}!`);
          console.log('🧾 Transaction receipt:', receipt.transactionHash);
          console.log('⛽ Gas used:', receipt.gasUsed.toString());
        } else {
          console.log(`❌ Transaction failed for ${target}`);
        }
      } catch (error) {
        console.error(`❌ Error burning from ${target}:`, error);
      }
    }
    
  } catch (error) {
    console.error('❌ Error:', error);
  }
}

export async function checkTokenBalances(tokenAddress: Address, addresses: string[], network: string) {
  console.log('💰 ERC20 Token Balance Checker');
  
  try {
    if (!addresses || addresses.length === 0) {
      throw new Error('❌ No addresses provided');
    }
    
    const { publicClient } = createClients(network);
    
    console.log('🪙 Token Address:', tokenAddress);
    console.log('🌐 Network:', publicClient.chain.name);
    
    // Get token info
    const [name, symbol, decimals] = await Promise.all([
      publicClient.readContract({
        address: tokenAddress,
        abi: ERC20TokenABI,
        functionName: 'name'
      }) as Promise<string>,
      publicClient.readContract({
        address: tokenAddress,
        abi: ERC20TokenABI,
        functionName: 'symbol'
      }) as Promise<string>,
      publicClient.readContract({
        address: tokenAddress,
        abi: ERC20TokenABI,
        functionName: 'decimals'
      }) as Promise<number>
    ]);
    
    console.log(`📄 Token: ${name} (${symbol})`);
    
    console.log('\n💰 Checking balances...');
    
    let totalBalance = 0n;
    
    for (const address of addresses) {
      try {
        const balance = await publicClient.readContract({
          address: tokenAddress,
          abi: ERC20TokenABI,
          functionName: 'balanceOf',
          args: [address as Address]
        }) as bigint;
        
        const formattedBalance = formatUnits(balance, decimals);
        console.log(`  ${address}: ${formattedBalance} ${symbol}`);
        totalBalance += balance;
      } catch (error) {
        console.log(`  ${address}: ❓ Error checking balance`);
      }
    }
    
    if (addresses.length > 1) {
      console.log(`\n📊 Total Balance: ${formatUnits(totalBalance, decimals)} ${symbol}`);
    }
    
  } catch (error) {
    console.error('❌ Error:', error);
  }
}

export async function getTokenInfo(tokenAddress: Address, network: string) {
  console.log('📄 ERC20 Token Information');
  
  try {
    const { publicClient } = createClients(network);
    
    console.log('🪙 Token Address:', tokenAddress);
    console.log('🌐 Network:', publicClient.chain.name);
    
    // Get all token information
    const [name, symbol, decimals, totalSupply] = await Promise.all([
      publicClient.readContract({
        address: tokenAddress,
        abi: ERC20TokenABI,
        functionName: 'name'
      }) as Promise<string>,
      publicClient.readContract({
        address: tokenAddress,
        abi: ERC20TokenABI,
        functionName: 'symbol'
      }) as Promise<string>,
      publicClient.readContract({
        address: tokenAddress,
        abi: ERC20TokenABI,
        functionName: 'decimals'
      }) as Promise<number>,
      publicClient.readContract({
        address: tokenAddress,
        abi: ERC20TokenABI,
        functionName: 'totalSupply'
      }) as Promise<bigint>
    ]);
    
    console.log('\n📊 Token Details:');
    console.log('═'.repeat(40));
    console.log(`📄 Name: ${name}`);
    console.log(`🏷️  Symbol: ${symbol}`);
    console.log(`🔢 Decimals: ${decimals}`);
    console.log(`💎 Total Supply: ${formatUnits(totalSupply, decimals)} ${symbol}`);
    console.log(`🧮 Total Supply (wei): ${totalSupply.toString()}`);
    
  } catch (error) {
    console.error('❌ Error:', error);
  }
}

export async function approveTokens(tokenAddress: Address, spenderAddresses: string[], amounts: string[], network: string) {
  console.log('✅ ERC20 Token Approval Tool');
  
  try {
    if (!spenderAddresses || spenderAddresses.length === 0) {
      throw new Error('❌ No spender addresses provided');
    }
    
    if (!amounts || amounts.length === 0) {
      throw new Error('❌ No amounts provided');
    }
    
    if (spenderAddresses.length !== amounts.length) {
      throw new Error('❌ Number of spender addresses must match number of amounts');
    }
    
    const { publicClient, walletClient, account } = createClients(network);
    
    if (!walletClient || !account) {
      throw new Error('❌ PRIVATE_KEY not set in .env file. Cannot perform transactions.');
    }
    
    console.log('🪙 Token Address:', tokenAddress);
    console.log('👤 Your Address:', account.address);
    console.log('🌐 Network:', publicClient.chain.name);
    
    // Get token info
    const [name, symbol, decimals] = await Promise.all([
      publicClient.readContract({
        address: tokenAddress,
        abi: ERC20TokenABI,
        functionName: 'name'
      }) as Promise<string>,
      publicClient.readContract({
        address: tokenAddress,
        abi: ERC20TokenABI,
        functionName: 'symbol'
      }) as Promise<string>,
      publicClient.readContract({
        address: tokenAddress,
        abi: ERC20TokenABI,
        functionName: 'decimals'
      }) as Promise<number>
    ]);
    
    console.log(`📄 Token: ${name} (${symbol}) - ${decimals} decimals`);
    
    // Check current balance
    const ownerBalance = await publicClient.readContract({
      address: tokenAddress,
      abi: ERC20TokenABI,
      functionName: 'balanceOf',
      args: [account.address]
    }) as bigint;
    
    console.log(`💰 Your balance: ${formatUnits(ownerBalance, decimals)} ${symbol}`);
    
    // Approve tokens for each spender
    console.log('\n✅ Approving token allowances...');
    
    for (let i = 0; i < spenderAddresses.length; i++) {
      const spender = spenderAddresses[i] as Address;
      const amount = amounts[i];
      
      try {
        const amountWei = parseUnits(amount, decimals);
        
        // Check current allowance
        const currentAllowance = await publicClient.readContract({
          address: tokenAddress,
          abi: ERC20TokenABI,
          functionName: 'allowance',
          args: [account.address, spender]
        }) as bigint;
        
        console.log(`\n⏳ Approving ${amount} ${symbol} for ${spender}...`);
        console.log(`📊 Current allowance: ${formatUnits(currentAllowance, decimals)} ${symbol}`);
        
        const tx = await walletClient.writeContract({
          address: tokenAddress,
          abi: ERC20TokenABI,
          functionName: 'approve',
          args: [spender, amountWei]
        });
        
        console.log('📤 Transaction hash:', tx);
        console.log('⏳ Waiting for confirmation...');
        
        const receipt = await publicClient.waitForTransactionReceipt({ hash: tx });
        
        if (receipt.status === 'success') {
          console.log(`✅ Successfully approved ${amount} ${symbol} for ${spender}!`);
          console.log('🧾 Transaction receipt:', receipt.transactionHash);
          console.log('⛽ Gas used:', receipt.gasUsed.toString());
          
          // Verify new allowance
          const newAllowance = await publicClient.readContract({
            address: tokenAddress,
            abi: ERC20TokenABI,
            functionName: 'allowance',
            args: [account.address, spender]
          }) as bigint;
          
          console.log(`📊 New allowance: ${formatUnits(newAllowance, decimals)} ${symbol}`);
        } else {
          console.log(`❌ Transaction failed for ${spender}`);
        }
      } catch (error) {
        console.error(`❌ Error approving for ${spender}:`, error);
      }
    }
    
  } catch (error) {
    console.error('❌ Error:', error);
  }
}

export async function checkAllowances(tokenAddress: Address, ownerAddresses: string[], spenderAddresses: string[], network: string) {
  console.log('🔍 ERC20 Token Allowance Checker');
  
  try {
    if (!ownerAddresses || ownerAddresses.length === 0) {
      throw new Error('❌ No owner addresses provided');
    }
    
    if (!spenderAddresses || spenderAddresses.length === 0) {
      throw new Error('❌ No spender addresses provided');
    }
    
    const { publicClient } = createClients(network);
    
    console.log('🪙 Token Address:', tokenAddress);
    console.log('🌐 Network:', publicClient.chain.name);
    
    // Get token info
    const [name, symbol, decimals] = await Promise.all([
      publicClient.readContract({
        address: tokenAddress,
        abi: ERC20TokenABI,
        functionName: 'name'
      }) as Promise<string>,
      publicClient.readContract({
        address: tokenAddress,
        abi: ERC20TokenABI,
        functionName: 'symbol'
      }) as Promise<string>,
      publicClient.readContract({
        address: tokenAddress,
        abi: ERC20TokenABI,
        functionName: 'decimals'
      }) as Promise<number>
    ]);
    
    console.log(`📄 Token: ${name} (${symbol})`);
    
    console.log('\n🔍 Checking allowances...');
    console.log('═'.repeat(80));
    
    for (const owner of ownerAddresses) {
      console.log(`\n👤 Owner: ${owner}`);
      
      for (const spender of spenderAddresses) {
        try {
          const allowance = await publicClient.readContract({
            address: tokenAddress,
            abi: ERC20TokenABI,
            functionName: 'allowance',
            args: [owner as Address, spender as Address]
          }) as bigint;
          
          const formattedAllowance = formatUnits(allowance, decimals);
          console.log(`  → Spender ${spender}: ${formattedAllowance} ${symbol}`);
        } catch (error) {
          console.log(`  → Spender ${spender}: ❓ Error checking allowance`);
        }
      }
    }
    
  } catch (error) {
    console.error('❌ Error:', error);
  }
}

export async function transferTokens(tokenAddress: Address, recipientAddresses: string[], amounts: string[], network: string) {
  console.log('💸 ERC20 Token Transfer Tool');
  
  try {
    if (!recipientAddresses || recipientAddresses.length === 0) {
      throw new Error('❌ No recipient addresses provided');
    }
    
    if (!amounts || amounts.length === 0) {
      throw new Error('❌ No amounts provided');
    }
    
    if (recipientAddresses.length !== amounts.length) {
      throw new Error('❌ Number of recipient addresses must match number of amounts');
    }
    
    const { publicClient, walletClient, account } = createClients(network);
    
    if (!walletClient || !account) {
      throw new Error('❌ PRIVATE_KEY not set in .env file. Cannot perform transactions.');
    }
    
    console.log('🪙 Token Address:', tokenAddress);
    console.log('👤 Your Address:', account.address);
    console.log('🌐 Network:', publicClient.chain.name);
    
    // Get token info
    const [symbol, decimals] = await Promise.all([
      publicClient.readContract({
        address: tokenAddress,
        abi: ERC20TokenABI,
        functionName: 'symbol'
      }) as Promise<string>,
      publicClient.readContract({
        address: tokenAddress,
        abi: ERC20TokenABI,
        functionName: 'decimals'
      }) as Promise<number>
    ]);
    
    // Check sender balance
    const senderBalance = await publicClient.readContract({
      address: tokenAddress,
      abi: ERC20TokenABI,
      functionName: 'balanceOf',
      args: [account.address]
    }) as bigint;
    
    console.log(`💰 Your balance: ${formatUnits(senderBalance, decimals)} ${symbol}`);
    
    // Transfer tokens to each recipient
    console.log('\n💸 Transferring tokens...');
    
    for (let i = 0; i < recipientAddresses.length; i++) {
      const recipient = recipientAddresses[i] as Address;
      const amount = amounts[i];
      
      try {
        const amountWei = parseUnits(amount, decimals);
        
        console.log(`\n⏳ Transferring ${amount} ${symbol} to ${recipient}...`);
        
        const tx = await walletClient.writeContract({
          address: tokenAddress,
          abi: ERC20TokenABI,
          functionName: 'transfer',
          args: [recipient, amountWei]
        });
        
        console.log('📤 Transaction hash:', tx);
        console.log('⏳ Waiting for confirmation...');
        
        const receipt = await publicClient.waitForTransactionReceipt({ hash: tx });
        
        if (receipt.status === 'success') {
          console.log(`✅ Successfully transferred ${amount} ${symbol} to ${recipient}!`);
          console.log('🧾 Transaction receipt:', receipt.transactionHash);
          console.log('⛽ Gas used:', receipt.gasUsed.toString());
        } else {
          console.log(`❌ Transaction failed for ${recipient}`);
        }
      } catch (error) {
        console.error(`❌ Error transferring to ${recipient}:`, error);
      }
    }
    
  } catch (error) {
    console.error('❌ Error:', error);
  }
}
